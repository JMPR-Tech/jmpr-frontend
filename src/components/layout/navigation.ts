import {
  ArrowLeftRight,
  Bot,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
  ShieldCheck,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  href: string | null;
  label: string;
  icon: LucideIcon;
  // Itens com ação não navegam: o menu executa a ação no clique.
  action?: "logout";
};

const home: NavigationItem = {
  href: "/dashboard",
  label: "Início",
  icon: LayoutDashboard,
};
const accounts: NavigationItem = {
  href: "/contas",
  label: "Minhas contas",
  icon: WalletCards,
};
const pix: NavigationItem = {
  href: "/pix",
  label: "Pix",
  icon: ArrowLeftRight,
};
const statement: NavigationItem = {
  href: "/extrato",
  label: "Extrato",
  icon: ReceiptText,
};
const security: NavigationItem = {
  href: "/seguranca",
  label: "Segurança",
  icon: ShieldCheck,
};
const assistant: NavigationItem = {
  href: "/assistente",
  label: "Assistente",
  icon: Bot,
};
const settings: NavigationItem = {
  href: "/configuracoes",
  label: "Configurações",
  icon: Settings,
};
const logout: NavigationItem = {
  href: "/login",
  label: "Sair",
  icon: LogOut,
  action: "logout",
};

export const primaryNavigation: NavigationItem[] = [home, pix, statement];

export const moreNavigation: NavigationItem[] = [
  accounts,
  security,
  assistant,
  settings,
  logout,
];

export const allNavigation = [
  home,
  accounts,
  pix,
  statement,
  security,
  assistant,
  settings,
  logout,
];

export function isNavigationItemActive(
  pathname: string,
  href: string | null,
) {
  if (href === null) {
    return false;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
