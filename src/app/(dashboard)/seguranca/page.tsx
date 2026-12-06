import { ShieldCheck } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function SegurancaPage() {
  return (
    <PagePlaceholder
      title="Segurança"
      description="As ferramentas e informações de segurança da conta estarão aqui."
      icon={ShieldCheck}
    />
  );
}
