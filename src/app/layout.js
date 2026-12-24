import AuthGuard from "@/app/components/auth-guard";
import { Suspense } from "react";

import "./globals.css";

export const metadata = {
  title: "Nastaria | Yönetim Paneli",
  description: "Nastaria Villa & Emlak Kiralama Yönetim Paneli",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
            </div>
          }
        >
          <AuthGuard>{children}</AuthGuard>
        </Suspense>
      </body>
    </html>
  );
}
