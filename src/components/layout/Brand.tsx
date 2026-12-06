import { ShieldCheck } from "lucide-react";

type BrandProps = {
  compact?: boolean;
  className?: string;
};

export function Brand({ compact = false, className = "" }: BrandProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
        <ShieldCheck aria-hidden="true" className="size-5" strokeWidth={2.2} />
      </span>
      <span
        className={`font-semibold tracking-tight text-foreground ${
          compact ? "text-sm sm:text-base" : "text-lg"
        }`}
      >
        Jumper <span className="text-primary">Guard</span>
      </span>
    </span>
  );
}
