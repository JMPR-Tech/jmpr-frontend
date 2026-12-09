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
      className="antialiased group/sidebar"
      data-sidebar-mode="expanded"
      data-dashboard-values-hidden="false"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var r=document.documentElement;r.dataset.sidebarMode=localStorage.getItem("jumper-guard-sidebar-mode")==="compact"?"compact":"expanded";r.dataset.dashboardValuesHidden=localStorage.getItem("jumper-guard-dashboard-hide-values")==="true"?"true":"false"}catch(_){}})()',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
