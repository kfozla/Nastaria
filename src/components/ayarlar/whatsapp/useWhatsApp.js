import { scheduleRequest } from "@/utils/scheduleRequest";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  startWhatsAppOAuth,
  completeWhatsAppOAuth,
  getWhatsAppAccounts,
  disconnectWhatsAppAccount,
  getWhatsAppApiError,
} from "@/app/lib/whatsappIntegration.service";
import {
  STATE_MAX_AGE,
  SIGNUP_TIMEOUT,
  RESULT_TIMEOUT,
  loadFacebookSDK,
  validMetaOrigin,
  getWabaId,
  getPhoneNumberId,
} from "@/components/ayarlar/whatsapp/metaSignup";

export function useWhatsApp() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sdkReady, setSdkReady] = useState(false);
  const [oauthKapali, setOauthKapali] = useState(false);
  const [signupConfig, setSignupConfig] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [disconnectingId, setDisconnectingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const attemptRef = useRef(null);
  const mountedRef = useRef(false);
  const timerRef = useRef(null);

  function clearAttemptTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  const loadAccounts = useCallback(async () => {
    setLoading(true);

    try {
      const data = await getWhatsAppAccounts();

      if (mountedRef.current) {
        setAccounts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(getWhatsAppApiError(err));
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const prepareSignup = useCallback(async () => {
    const config = await startWhatsAppOAuth();

    if (!mountedRef.current) return;
    setOauthKapali(config?.enabled === false);
    if (config?.enabled === false) {
      setSdkReady(false);
      setSignupConfig(null);
      return;
    }
    if (!config?.state || !config?.appId || !config?.configId) {
      throw new Error("WhatsApp OAuth ayarları eksik.");
    }

    await loadFacebookSDK(config.appId, config.graphVersion);

    const prepared = {
      ...config,
      preparedAt: Date.now(),
    };

    if (mountedRef.current) {
      setSignupConfig(prepared);
      setSdkReady(true);
    }

    return prepared;
  }, []);

  useEffect(
    () =>
      scheduleRequest(() => {
        mountedRef.current = true;

        loadAccounts();

        prepareSignup().catch((err) => {
          if (mountedRef.current) {
            setError(getWhatsAppApiError(err));
            setSdkReady(false);
          }
        });

        return () => {
          mountedRef.current = false;
          clearAttemptTimer();
          attemptRef.current = null;
        };
      }),
    [loadAccounts, prepareSignup],
  );

  const resetAttempt = useCallback((attempt) => {
    if (attemptRef.current !== attempt) return;

    clearAttemptTimer();
    attemptRef.current = null;

    if (mountedRef.current) {
      setConnecting(false);
    }
  }, []);

  const failAttempt = useCallback(
    (attempt, message) => {
      if (attemptRef.current !== attempt) return;

      if (mountedRef.current) {
        setError(message);
        setNotice("");
      }

      resetAttempt(attempt);

      prepareSignup().catch((err) => {
        if (mountedRef.current) {
          setSdkReady(false);
          setSignupConfig(null);
          setError(getWhatsAppApiError(err));
        }
      });
    },
    [resetAttempt, prepareSignup],
  );

  const finishAttempt = useCallback(
    async (attempt) => {
      if (!attempt || attemptRef.current !== attempt) {
        return;
      }

      if (attempt.completing) return;

      if (!attempt.code || !attempt.wabaId || !attempt.phoneNumberId) {
        return;
      }

      attempt.completing = true;
      clearAttemptTimer();

      console.info("[WhatsApp OAuth] Completing signup", {
        hasCode: true,
        hasWabaId: true,
        hasPhoneNumberId: true,
      });

      try {
        const result = await completeWhatsAppOAuth({
          state: attempt.state,
          code: attempt.code,
          wabaId: attempt.wabaId,
          phoneNumberId: attempt.phoneNumberId,
        });

        if (!mountedRef.current) return;

        if (result?.connected !== true) {
          throw new Error("Backend WhatsApp bağlantısını doğrulamadı.");
        }

        setError("");
        setNotice(
          "WhatsApp hesabı başarıyla kaydedildi. Telefon numarasının Cloud API kayıt durumunu ayrıca doğrulayın.",
        );

        await loadAccounts();
      } catch (err) {
        if (mountedRef.current) {
          setError(getWhatsAppApiError(err));
        }
      } finally {
        resetAttempt(attempt);

        prepareSignup().catch((err) => {
          if (mountedRef.current) {
            setSdkReady(false);
            setSignupConfig(null);
            setError(getWhatsAppApiError(err));
          }
        });
      }
    },
    [loadAccounts, prepareSignup, resetAttempt],
  );

  // Meta Embedded Signup session bilgileri
  useEffect(() => {
    function handleMetaMessage(event) {
      if (!validMetaOrigin(event.origin)) return;

      let payload;

      try {
        payload =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }

      if (payload?.type !== "WA_EMBEDDED_SIGNUP") {
        return;
      }

      const attempt = attemptRef.current;
      if (!attempt) return;

      const eventName = payload.event;
      const data = payload.data || {};

      const wabaId = getWabaId(data);
      const phoneNumberId = getPhoneNumberId(data);

      // Hassas degerleri konsola yazmiyoruz.
      console.info("[WA Signup]", {
        event: eventName,
        hasWabaId: Boolean(wabaId),
        hasPhoneNumberId: Boolean(phoneNumberId),
        hasMessagingAccountIds: Boolean(data.messaging_account_ids),
      });

      if (
        eventName === "FINISH" ||
        eventName === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING"
      ) {
        attempt.wabaId = wabaId;
        attempt.phoneNumberId = phoneNumberId;

        if (!wabaId || !phoneNumberId) {
          failAttempt(
            attempt,
            "Meta yetkilendirmeyi tamamladı ancak WABA veya telefon numarası ID bilgisi eksik geldi.",
          );
          return;
        }

        finishAttempt(attempt);
        return;
      }

      if (eventName === "CANCEL" || eventName === "ERROR") {
        failAttempt(
          attempt,
          eventName === "CANCEL"
            ? "WhatsApp bağlantı işlemi iptal edildi."
            : "Meta WhatsApp bağlantısı sırasında hata verdi.",
        );
      }
    }

    window.addEventListener("message", handleMetaMessage);

    return () => {
      window.removeEventListener("message", handleMetaMessage);
    };
  }, [finishAttempt, failAttempt]);

  function connectWhatsApp() {
    if (connecting || !sdkReady || !signupConfig) {
      return;
    }

    setError("");
    setNotice("");

    if (window.location.protocol !== "https:") {
      setError(
        "WhatsApp bağlantısı için HTTPS gerekiyor. Canlı panelden deneyin.",
      );
      return;
    }

    if (Date.now() - signupConfig.preparedAt > STATE_MAX_AGE) {
      setError("Bağlantı oturumu eskidi. Yenile butonuna basın.");

      setSdkReady(false);
      setSignupConfig(null);

      prepareSignup().catch((err) => {
        setError(getWhatsAppApiError(err));
      });

      return;
    }

    if (!window.FB) {
      setError("Meta SDK henüz hazır değil.");
      return;
    }

    const attempt = {
      state: signupConfig.state,
      code: null,
      wabaId: null,
      phoneNumberId: null,
      completing: false,
    };

    attemptRef.current = attempt;

    setConnecting(true);
    setSdkReady(false);
    setSignupConfig(null);

    // Popup aciksa maksimum 9 dakika bekle.
    timerRef.current = setTimeout(() => {
      if (attemptRef.current === attempt) {
        failAttempt(
          attempt,
          "WhatsApp bağlantısı tamamlanamadı veya zaman aşımına uğradı.",
        );
      }
    }, SIGNUP_TIMEOUT);

    try {
      // Dogrudan kullanici tiklamasinda cagrilir.
      window.FB.login(
        (response) => {
          if (attemptRef.current !== attempt) return;

          const code = response?.authResponse?.code;

          console.info("[WA OAuth]", {
            hasCode: Boolean(code),
            status: response?.status || "unknown",
          });

          if (!code) {
            failAttempt(
              attempt,
              "Meta yetkilendirme kodu alınamadı. İşlem iptal edilmiş veya Meta tarafından engellenmiş olabilir.",
            );
            return;
          }

          attempt.code = code;

          // Code varsa ama FINISH gelmediyse
          // sonsuz beklemeyi engelle.
          if (!attempt.wabaId || !attempt.phoneNumberId) {
            clearAttemptTimer();

            timerRef.current = setTimeout(() => {
              if (attemptRef.current === attempt && !attempt.completing) {
                failAttempt(
                  attempt,
                  "Meta yetkilendirme kodunu gönderdi ancak WhatsApp hesap bilgileri gelmedi.",
                );
              }
            }, RESULT_TIMEOUT);
          }

          finishAttempt(attempt);
        },
        {
          config_id: signupConfig.configId,
          response_type: "code",
          override_default_response_type: true,
          extras: {
            setup: {},
          },
        },
      );
    } catch (err) {
      failAttempt(
        attempt,
        err?.message || "WhatsApp bağlantısı başlatılamadı.",
      );
    }
  }

  async function refresh() {
    if (connecting || disconnectingId !== null) {
      return;
    }

    setError("");
    setNotice("");
    setSdkReady(false);

    try {
      await Promise.all([loadAccounts(), prepareSignup()]);
    } catch (err) {
      setError(getWhatsAppApiError(err));
    }
  }

  async function disconnect(account) {
    if (disconnectingId !== null || connecting) {
      return;
    }

    const confirmed = window.confirm(
      `${account.displayPhoneNumber || account.phoneNumberId} numarasının bağlantısını kesmek istiyor musunuz?\n\nMesaj geçmişiniz korunacak ancak panelden WhatsApp mesajlaşması duracak.`,
    );

    if (!confirmed) return;

    setDisconnectingId(account.id);
    setError("");
    setNotice("");

    try {
      await disconnectWhatsAppAccount(account.id);

      setNotice("WhatsApp bağlantısı kesildi. Mesaj geçmişiniz korundu.");

      await loadAccounts();
    } catch (err) {
      setError(getWhatsAppApiError(err));
    } finally {
      setDisconnectingId(null);
    }
  }

  const connectedAccounts = accounts.filter((account) => account.isConnected);

  const isBusy = connecting || disconnectingId !== null;

  return {
    loading,
    sdkReady,
    oauthKapali,
    signupConfig,
    connecting,
    disconnectingId,
    error,
    notice,
    connectWhatsApp,
    refresh,
    disconnect,
    connectedAccounts,
    isBusy,
  };
}
