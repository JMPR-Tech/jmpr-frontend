import { ReceiptText } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function ExtratoPage() {
  return (
    <PagePlaceholder
      title="Extrato"
      description="Seu histórico e suas movimentações serão apresentados aqui."
      icon={ReceiptText}
    />
  );
}
