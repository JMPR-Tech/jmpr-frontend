import {
  BadgeAlert,
  ContactRound,
  KeyRound,
  MessageCircleCheck,
  type LucideIcon,
} from "lucide-react";
import {
  securityMockData,
  type SecurityGuidanceId,
} from "@/mocks/securityMockData";

const guidanceIcons = {
  urgency: BadgeAlert,
  recipient: ContactRound,
  privacy: KeyRound,
  "known-channel": MessageCircleCheck,
} satisfies Record<SecurityGuidanceId, LucideIcon>;

export function SecurityGuidance() {
  return (
    <section aria-labelledby="security-guidance-title">
      <div>
        <h2
          id="security-guidance-title"
          className="text-lg font-semibold tracking-tight"
        >
          Orientações de segurança
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Boas práticas para proteger sua conta.
        </p>
      </div>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {securityMockData.guidance.map(({ id, title, description }) => {
          const Icon = guidanceIcons[id];

          return (
            <li
              key={id}
              className="flex items-start gap-3 rounded-2xl border border-primary/10 bg-primary/5 p-4"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-primary">
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
