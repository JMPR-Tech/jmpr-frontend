import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jumper Guard",
  description:
    "Plataforma financeira com foco em segurança e prevenção de fraudes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className="h-full antialiased group/sidebar"
      data-sidebar-mode="expanded"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{document.documentElement.dataset.sidebarMode=localStorage.getItem("jumper-guard-sidebar-mode")==="compact"?"compact":"expanded"}catch(_){}})()',
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
