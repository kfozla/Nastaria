"use client";

import { useSyncExternalStore, useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/app/services/auth.service";
import { setAccessToken, clearAccessToken } from "@/app/lib/authToken";
import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/schemas/auth.schema";
import Image from "next/image";

const subscribeYear = () => () => {};
const getYear = () => new Date().getFullYear();
const serverYear = () => null;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const year = useSyncExternalStore(subscribeYear, getYear, serverYear);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
    mode: "onTouched",
  });

  const onSubmit = async (data) => {
    setError("");

    try {
      // Backend accessToken'i JSON ile, refresh token'i HttpOnly cookie ile döndürmeli.
      const response = await loginUser({
        username: data.username.trim(),
        password: data.password,
      });

      if (!response?.accessToken) {
        throw new Error("Access token alınamadı.");
      }

      // Token yalnızca bu sekmenin belleğinde saklanır.
      // Yeni sekmeler refresh cookie üzerinden yeniden access token alır.
      setAccessToken(response.accessToken);

      router.replace("/dashboard");
    } catch (err) {
      clearAccessToken();

      const message = err.response?.data?.message;
      setError(
        typeof message === "string"
          ? message
          : err.response?.status === 401
            ? "Kullanıcı adı veya şifre hatalı."
            : err.message || "Giriş işlemi başarısız.",
      );
    }
  };

  return (
    <main className="relative isolate flex min-h-screen overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-[url('/images/nastaria-login-bg.png')] bg-cover bg-center"
      />
      {/* SOL PANEL - VILLA GORSELI */}
      <section className="relative z-10 hidden min-h-screen w-[66%] flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
        <div className="relative flex items-center gap-3">
          <Image
            src="/images/nastaria-logo-beyaz.webp"
            alt="Nastaria"
            width={1115}
            height={274}
            className="h-auto w-48 rounded-xl p-1"
          />
        </div>
        <div className="relative max-w-lg">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-teal-200">
            <ShieldCheck size={18} /> Emlak yönetimi
          </div>
          <h1 className="text-4xl leading-tight font-bold tracking-tight xl:text-5xl">
            Portföyünüz ve rezervasyonlarınız tek panelde.
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-200">
            Takviminizi, misafirlerinizi ve günlük işlerinizi buradan yönetin.
          </p>
        </div>
      </section>

      {/* SAG PANEL - LOGIN */}

      <section className="relative z-10 flex min-h-screen w-full flex-col bg-gray-900/66 backdrop-blur-sm lg:w-[34%]">
        {/* Mobile Brand */}

        <div className="m-4 mb-0 flex items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-3 lg:hidden">
          <Image
            src="/images/nastaria-logo-beyaz.webp"
            alt="Nastaria"
            width={1115}
            height={274}
            className="h-auto w-36 rounded-xl p-1"
          />
          <span className="text-right text-sm font-semibold text-white">
            Yönetim Paneli
          </span>
        </div>

        {/* Form Container */}

        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10 lg:px-12 xl:px-20">
          <div className="w-full max-w-[410px]">
            {/* Header */}

            <div className="mb-10 mx-auto text-center lg:mb-12">
              <div className="mb-6 hidden h-14 w-14 items-center justify-center rounded-2xl  text-blue-600 lg:flex mx-auto">
                <Image
                  src="/images/beyaz-icon.png"
                  alt="Nastaria"
                  width={56}
                  height={56}
                />
                {/* <LockKeyhole size={26} strokeWidth={1.8} /> */}
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Tekrar hoş geldiniz.
              </h2>

              <p className="mt-3 text-[15px] leading-7 text-slate-200">
                Yönetim paneline erişmek için hesap bilgilerinizi girin.
              </p>
            </div>

            {/* Login Form */}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-6"
            >
              {/* Username */}

              <div>
                <label
                  htmlFor="username"
                  className="mb-2.5 block text-sm font-semibold text-white"
                >
                  Kullanıcı Adı
                </label>

                <div className="relative">
                  <UserRound
                    size={19}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="username"
                    type="text"
                    placeholder="Kullanıcı adınızı girin"
                    autoComplete="username"
                    aria-invalid={!!errors.username}
                    aria-describedby={
                      errors.username ? "username-error" : undefined
                    }
                    {...register("username")}
                    className={`h-[54px] w-full rounded-xl border bg-white/95 pr-4 pl-12 text-[15px] text-slate-900 outline-none transition-all placeholder:text-slate-500 focus:bg-white focus:ring-4 ${
                      errors.username
                        ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                        : "border-white hover:border-white focus:border-blue-500 focus:ring-blue-100"
                    }`}
                  />
                </div>

                {errors.username && (
                  <p id="username-error" className="mt-2 text-sm text-red-500">
                    {errors.username.message}
                  </p>
                )}
              </div>

              {/* Password */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2.5 block text-sm font-semibold text-white"
                >
                  Şifre
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Şifrenizi girin"
                    autoComplete="current-password"
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    {...register("password")}
                    className={`h-[54px] w-full rounded-xl border bg-white/95 pr-12 pl-12 text-[15px] text-slate-900 outline-none transition-all placeholder:text-slate-500 focus:bg-white focus:ring-4 ${
                      errors.password
                        ? "border-red-400 focus:border-red-400 focus:ring-red-50"
                        : "border-white hover:border-white focus:border-blue-500 focus:ring-blue-100"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Şifreyi gizle" : "Şifreyi göster"
                    }
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-500 transition hover:text-slate-900"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.password && (
                  <p id="password-error" className="mt-2 text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* API Error */}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Submit Button */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 text-[15px] font-semibold text-white shadow-lg shadow-blue-600/15 transition-all hover:bg-blue-700 hover:shadow-blue-600/25 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Giriş yapılıyor...
                  </>
                ) : (
                  <>
                    Giriş Yap
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Security Note */}

            <div className="mt-10 flex items-start gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 backdrop-blur-sm">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-slate-200"
              />

              <p className="text-xs leading-5 text-slate-100">
                Bu alan yalnızca yetkili personelin kullanımına yöneliktir.
                Hesap bilgilerinizi kimseyle paylaşmayın.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}

        <footer className="px-6 pb-7 text-center text-xs text-slate-300">
          © {year} Nastaria. Tüm hakları saklıdır.
        </footer>
      </section>
    </main>
  );
}
