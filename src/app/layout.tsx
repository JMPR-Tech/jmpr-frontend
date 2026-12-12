import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ServerWakeNotice } from "@/components/shared/ServerWakeNotice";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jumper Guard",
  description:
    "Plataforma financeira com foco em segurança e prevenção de fraudes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <ServerWakeNotice />
      </body>
    </html>
  );
}
