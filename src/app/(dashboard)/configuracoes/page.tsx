import { Settings } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function ConfiguracoesPage() {
  return (
    <PagePlaceholder
      title="Configurações"
      description="As preferências da sua conta poderão ser ajustadas aqui."
      icon={Settings}
    />
  );
}
