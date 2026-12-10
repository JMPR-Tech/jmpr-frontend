import { PixTransferExperience } from "@/features/pix/PixTransferExperience";

export default function PixPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 sm:space-y-8">
      <section aria-labelledby="pix-title">
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Faça uma transferência.
        </p>
      </section>

      <PixTransferExperience />
    </div>
  );
}
