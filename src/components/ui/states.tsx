import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "./button";

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl bg-white px-5 py-8 text-center">
      <Inbox aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
      <p className="mt-2 font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="rounded-2xl bg-white p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <p className="text-sm font-semibold text-destructive">{message}</p>
          {onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry} className="mt-3 min-h-9">
              Tentar novamente
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
