type ServiceKey = "barber" | "clinic" | "pages" | "custom";

export function ServiceVisual({ kind, title }: { kind: ServiceKey; title: string }) {
  switch (kind) {
    case "barber":
      return (
        <svg viewBox="0 0 480 320" className="h-full w-full" role="img" aria-label={title}>
          <rect width="480" height="320" fill="#e3edfb" />
          <rect x="36" y="36" width="250" height="248" rx="22" fill="#ffffff" />
          <rect x="58" y="58" width="120" height="14" rx="7" fill="#0b1220" />
          <rect x="58" y="88" width="196" height="10" rx="5" fill="#c7d5e8" />
          <rect x="58" y="122" width="206" height="46" rx="14" fill="#f5f8fc" />
          <rect x="58" y="180" width="206" height="46" rx="14" fill="#d6f3fb" />
          <circle cx="78" cy="145" r="10" fill="#2563eb" />
          <circle cx="78" cy="203" r="10" fill="#7c3aed" />
          <rect x="312" y="54" width="132" height="212" rx="28" fill="#0b1220" />
          <rect x="328" y="78" width="100" height="148" rx="16" fill="#121a2e" />
          <rect x="344" y="98" width="68" height="10" rx="5" fill="#22d3ee" />
          <rect x="344" y="120" width="52" height="8" rx="4" fill="#94a7c4" />
          <rect x="344" y="156" width="68" height="28" rx="14" fill="#2563eb" />
        </svg>
      );
    case "clinic":
      return (
        <svg viewBox="0 0 480 320" className="h-full w-full" role="img" aria-label={title}>
          <rect width="480" height="320" fill="#eef3fa" />
          <rect x="40" y="42" width="400" height="236" rx="24" fill="#ffffff" />
          <rect x="64" y="66" width="160" height="16" rx="8" fill="#0b1220" />
          <rect x="64" y="102" width="352" height="1" fill="#c7d5e8" />
          <rect x="64" y="124" width="352" height="36" rx="12" fill="#f5f8fc" />
          <rect x="64" y="172" width="352" height="36" rx="12" fill="#e3edfb" />
          <rect x="64" y="220" width="352" height="36" rx="12" fill="#f5f8fc" />
          <circle cx="86" cy="142" r="8" fill="#22d3ee" />
          <circle cx="86" cy="190" r="8" fill="#2563eb" />
          <circle cx="86" cy="238" r="8" fill="#7c3aed" />
          <rect x="108" y="136" width="140" height="12" rx="6" fill="#5b6b82" />
          <rect x="108" y="184" width="168" height="12" rx="6" fill="#5b6b82" />
          <rect x="108" y="232" width="120" height="12" rx="6" fill="#5b6b82" />
        </svg>
      );
    case "pages":
      return (
        <svg viewBox="0 0 480 320" className="h-full w-full" role="img" aria-label={title}>
          <rect width="480" height="320" fill="#f5f8fc" />
          <rect x="156" y="28" width="168" height="264" rx="32" fill="#0b1220" />
          <rect x="170" y="52" width="140" height="216" rx="22" fill="#ffffff" />
          <circle cx="240" cy="92" r="22" fill="#d6f3fb" />
          <rect x="196" y="128" width="88" height="10" rx="5" fill="#0b1220" />
          <rect x="188" y="150" width="104" height="8" rx="4" fill="#c7d5e8" />
          <rect x="190" y="180" width="100" height="28" rx="14" fill="#2563eb" />
          <rect x="190" y="218" width="100" height="28" rx="14" fill="#e3edfb" />
        </svg>
      );
    case "custom":
      return (
        <svg viewBox="0 0 480 320" className="h-full w-full" role="img" aria-label={title}>
          <rect width="480" height="320" fill="#e3edfb" />
          <rect x="34" y="40" width="412" height="240" rx="24" fill="#0b1220" />
          <rect x="54" y="62" width="372" height="28" rx="10" fill="#121a2e" />
          <circle cx="72" cy="76" r="5" fill="#22d3ee" />
          <circle cx="90" cy="76" r="5" fill="#2563eb" />
          <circle cx="108" cy="76" r="5" fill="#7c3aed" />
          <rect x="54" y="108" width="150" height="148" rx="16" fill="#121a2e" />
          <rect x="220" y="108" width="206" height="68" rx="16" fill="#121a2e" />
          <rect x="220" y="188" width="206" height="68" rx="16" fill="#121a2e" />
          <rect x="74" y="132" width="90" height="10" rx="5" fill="#a5f3fc" />
          <rect x="74" y="154" width="110" height="8" rx="4" fill="#94a7c4" />
          <rect x="240" y="132" width="120" height="10" rx="5" fill="#22d3ee" />
          <rect x="240" y="212" width="96" height="10" rx="5" fill="#7c3aed" />
        </svg>
      );
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
