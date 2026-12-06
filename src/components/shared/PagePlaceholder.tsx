import type { LucideIcon } from "lucide-react";

type PagePlaceholderProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export function PagePlaceholder({
  title,
  description,
  icon: Icon,
}: PagePlaceholderProps) {
  return (
    <section
      aria-labelledby="page-title"
      className="mx-auto w-full max-w-5xl rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8 lg:p-10"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-complementary/25 text-primary">
        <Icon aria-hidden="true" className="size-7" />
      </div>
      <p className="mt-7 text-sm font-semibold text-primary">Área do cliente</p>
      <h1
        id="page-title"
        className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        {description}
      </p>
      <div className="mt-8 rounded-2xl border border-dashed border-primary/20 bg-surface/60 p-5 text-sm leading-6 text-muted-foreground sm:p-6">
        Esta área está preparada e será implementada em uma próxima etapa do
        projeto.
      </div>
    </section>
  );
}
