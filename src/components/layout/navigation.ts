import {
  ArrowLeftRight,
  Bot,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
  ShieldCheck,
  UserRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  href: string | null;
  label: string;
  icon: LucideIcon;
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
const profile: NavigationItem = {
  href: "/perfil",
  label: "Perfil",
  icon: UserRound,
};
const settings: NavigationItem = {
  href: "/configuracoes",
  label: "Configurações",
  icon: Settings,
};
const logout: NavigationItem = {
  href: "/",
  label: "Sair",
  icon: LogOut,
};

export const primaryNavigation: NavigationItem[] = [home, pix, statement];

export const moreNavigation: NavigationItem[] = [
  accounts,
  security,
  assistant,
  profile,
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
  profile,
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
