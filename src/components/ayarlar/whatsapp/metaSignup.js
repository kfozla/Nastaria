export const STATE_MAX_AGE = 8 * 60 * 1000;

export const SIGNUP_TIMEOUT = 9 * 60 * 1000;

export const RESULT_TIMEOUT = 15000;

let sdkPromise = null;

let sdkKey = "";
export function loadFacebookSDK(appId, version = "v27.0") {
  const key = String(appId) + "/" + version;
  if (sdkPromise && sdkKey !== key) {
    return Promise.reject(
      new Error(
        "Meta uygulaması veya sürümü değişti. Yeni giriş için sayfayı yenileyin.",
      ),
    );
  }
  sdkKey = key;
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    if (!appId) {
      reject(new Error("Meta App ID eksik."));
      return;
    }

    window.fbAsyncInit = function () {
      try {
        window.FB.init({
          appId: String(appId),
          cookie: true,
          xfbml: false,
          version,
        });

        resolve(window.FB);
      } catch (error) {
        reject(error);
      }
    };

    if (window.FB) {
      window.fbAsyncInit();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onerror = () => reject(new Error("Meta SDK yüklenemedi."));

    document.body.appendChild(script);
  }).catch((error) => {
    sdkPromise = null;
    throw error;
  });

  return sdkPromise;
}

export function validMetaOrigin(origin) {
  try {
    const url = new URL(origin);

    return (
      url.protocol === "https:" &&
      (url.hostname === "facebook.com" ||
        url.hostname.endsWith(".facebook.com"))
    );
  } catch {
    return false;
  }
}

export function getWabaId(data) {
  const ids = data?.messaging_account_ids;

  const firstId = Array.isArray(ids) ? ids[0] : null;

  const candidate =
    data?.waba_id ||
    (typeof firstId === "object" ? firstId?.waba_id || firstId?.id : firstId) ||
    null;

  return candidate ? String(candidate) : null;
}

export function getPhoneNumberId(data) {
  const candidate =
    data?.phone_number_id ||
    data?.phoneNumberId ||
    data?.phone_number?.id ||
    null;

  return candidate ? String(candidate) : null;
}
