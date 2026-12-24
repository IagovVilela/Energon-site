import type { ReactNode } from "react";

type IllustrationProps = {
  id: string;
};

function Frame({ id, children }: IllustrationProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 140" className="h-full w-full" aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3fbfe" />
          <stop offset="52%" stopColor="#eef3fa" />
          <stop offset="100%" stopColor="#ece8fb" />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="52%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect width="320" height="140" rx="18" fill={`url(#${id}-bg)`} />
      {children}
    </svg>
  );
}

export function BriefingIllustration({ id }: IllustrationProps) {
  return (
    <Frame id={id}>
      <path d="M46 38h62c8 0 14 6 14 14v22c0 8-6 14-14 14H78l-16 14v-14H46c-8 0-14-6-14-14V52c0-8 6-14 14-14z" fill="#ffffff" stroke={`url(#${id}-line)`} strokeWidth="2.2" />
      <path d="M54 56h52M54 68h36" stroke="#7aa0d8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M86 86h48c7 0 12 5 12 12v14c0 7-5 12-12 12h-10l12 12v-12H86c-7 0-12-5-12-12V98c0-7 5-12 12-12z" fill="#e8f7fb" stroke="#2563eb" strokeWidth="2.1" />
      <path d="M90 100h36M90 110h24" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />

      <rect x="176" y="24" width="108" height="96" rx="12" fill="#ffffff" stroke="#0b1220" strokeWidth="2.2" />
      <rect x="210" y="16" width="40" height="16" rx="6" fill="#e8edf5" stroke="#2563eb" strokeWidth="2" />
      <circle cx="230" cy="24" r="3.2" fill="#22d3ee" />

      <rect x="192" y="48" width="16" height="16" rx="4" fill="#e8f7fb" stroke="#22d3ee" strokeWidth="1.8" />
      <path d="M196 56.5l3.2 3.2 6.2-7" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M216 56h50" stroke="#c7d5e8" strokeWidth="2.4" strokeLinecap="round" />

      <rect x="192" y="74" width="16" height="16" rx="4" fill="#e8f7fb" stroke="#2563eb" strokeWidth="1.8" />
      <path d="M196 82.5l3.2 3.2 6.2-7" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M216 82h44" stroke="#c7d5e8" strokeWidth="2.4" strokeLinecap="round" />

      <rect x="192" y="100" width="16" height="16" rx="4" fill="#f3eefe" stroke="#7c3aed" strokeWidth="1.8" />
      <path d="M196 108.5l3.2 3.2 6.2-7" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M216 108h40" stroke="#c7d5e8" strokeWidth="2.4" strokeLinecap="round" />
    </Frame>
  );
}

export function ProposalIllustration({ id }: IllustrationProps) {
  return (
    <Frame id={id}>
      <rect x="36" y="22" width="188" height="98" rx="14" fill="#ffffff" stroke="#0b1220" strokeWidth="2.2" />
      <rect x="36" y="22" width="188" height="18" rx="14" fill="#eef3fa" />
      <rect x="36" y="32" width="188" height="8" fill="#eef3fa" />
      <circle cx="50" cy="31" r="3" fill="#22d3ee" />
      <circle cx="60" cy="31" r="3" fill="#2563eb" />
      <circle cx="70" cy="31" r="3" fill="#7c3aed" />

      <rect x="48" y="50" width="78" height="18" rx="5" fill={`url(#${id}-fill)`} stroke="#2563eb" strokeWidth="1.6" />
      <rect x="48" y="76" width="48" height="30" rx="6" fill="#e8f7fb" stroke="#22d3ee" strokeWidth="1.6" />
      <rect x="104" y="76" width="48" height="30" rx="6" fill="#eef0ff" stroke="#7c3aed" strokeWidth="1.6" />
      <rect x="160" y="50" width="50" height="56" rx="6" fill="#f5f8fc" stroke="#c7d5e8" strokeWidth="1.6" />
      <path d="M168 64h34M168 74h26M168 84h30" stroke="#9bb0cc" strokeWidth="2" strokeLinecap="round" />

      <circle cx="248" cy="46" r="11" fill="#22d3ee" />
      <circle cx="276" cy="46" r="11" fill="#2563eb" />
      <circle cx="262" cy="70" r="11" fill="#7c3aed" />

      <path d="M236 104h52" stroke="#0b1220" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M244 100v8M256 100v8M268 100v8M280 100v8" stroke="#7aa0d8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M214 86l10 22-4 2-6-8-6 10-4-2 8-14z" fill="#ffffff" stroke="#2563eb" strokeWidth="1.8" strokeLinejoin="round" />
    </Frame>
  );
}

export function BuildIllustration({ id }: IllustrationProps) {
  return (
    <Frame id={id}>
      <rect x="28" y="20" width="196" height="100" rx="14" fill="#ffffff" stroke="#0b1220" strokeWidth="2.2" />
      <rect x="28" y="20" width="196" height="18" rx="14" fill="#0b1220" />
      <rect x="28" y="30" width="196" height="8" fill="#0b1220" />
      <circle cx="42" cy="29" r="3" fill="#22d3ee" />
      <circle cx="52" cy="29" r="3" fill="#2563eb" />
      <circle cx="62" cy="29" r="3" fill="#7c3aed" />

      <rect x="42" y="50" width="52" height="28" rx="6" fill="#e8f7fb" stroke="#22d3ee" strokeWidth="1.7" />
      <rect x="102" y="50" width="52" height="28" rx="6" fill={`url(#${id}-fill)`} stroke="#2563eb" strokeWidth="1.7" />
      <rect x="162" y="50" width="48" height="28" rx="6" fill="none" stroke="#7c3aed" strokeWidth="1.7" strokeDasharray="4 3" />
      <rect x="42" y="86" width="112" height="14" rx="5" fill="#eef3fa" />
      <rect x="42" y="86" width="86" height="14" rx="5" fill={`url(#${id}-line)`} />
      <path d="M164 90h40M164 98h28" stroke="#9bb0cc" strokeWidth="2" strokeLinecap="round" />

      <circle cx="262" cy="52" r="22" fill="#ffffff" stroke={`url(#${id}-line)`} strokeWidth="2.2" />
      <circle cx="262" cy="52" r="8" fill="none" stroke="#2563eb" strokeWidth="2.2" />
      <path d="M262 26v8M262 70v8M236 52h8M280 52h8M244 34l6 6M274 64l6 6M280 34l-6 6M250 64l-6 6" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" />

      <path d="M236 96h18l-8 10 8 10h-18" fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M270 96h18l-8 10 8 10h-18" fill="none" stroke="#22d3ee" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M258 94l8 24" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" />
    </Frame>
  );
}

export function DeliveryIllustration({ id }: IllustrationProps) {
  return (
    <Frame id={id}>
      <rect x="34" y="24" width="168" height="94" rx="14" fill="#ffffff" stroke="#0b1220" strokeWidth="2.2" />
      <rect x="34" y="24" width="168" height="16" rx="14" fill="#eef3fa" />
      <rect x="34" y="32" width="168" height="8" fill="#eef3fa" />
      <circle cx="48" cy="32" r="2.8" fill="#22d3ee" />
      <circle cx="58" cy="32" r="2.8" fill="#2563eb" />
      <circle cx="68" cy="32" r="2.8" fill="#7c3aed" />
      <rect x="48" y="52" width="70" height="10" rx="5" fill="#e8f7fb" />
      <rect x="48" y="70" width="92" height="8" rx="4" fill="#e8edf5" />
      <rect x="48" y="86" width="78" height="8" rx="4" fill="#e8edf5" />
      <rect x="48" y="102" width="54" height="8" rx="4" fill="#ece8fb" />

      <circle cx="168" cy="86" r="24" fill="#ffffff" stroke={`url(#${id}-line)`} strokeWidth="2.4" />
      <circle cx="168" cy="86" r="16" fill="#e8f7fb" />
      <path d="M159 86.5l6 6 12-14" fill="none" stroke="#2563eb" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M248 26c7 8 11 18 11 30 0 6-2 11-5 15h-12c-3-4-5-9-5-15 0-12 4-22 11-30z" fill="#e8f7fb" stroke="#2563eb" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="248" cy="46" r="3.4" fill="#22d3ee" />
      <path d="M237 62l-7 10 8-3M259 62l7 10-8-3" fill="#ece8fb" stroke="#7c3aed" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M244 74c0 6 2 10 4 13 2-3 4-7 4-13" fill="none" stroke="#7c3aed" strokeWidth="1.8" strokeLinecap="round" />

      <path d="M278 58c0-8 6-13 13-13" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
      <path d="M270 62c0-8 6-14 14-14s14 6 14 14v8h-28v-8z" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
      <path d="M278 70h12" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" />
      <circle cx="298" cy="50" r="3.4" fill="#22d3ee" />

      <path d="M228 92h62c6 0 10 4 10 10v2c0 6-4 10-10 10h-36l-10 8v-8h-16c-6 0-10-4-10-10v-2c0-6 4-10 10-10z" fill="#ffffff" stroke={`url(#${id}-line)`} strokeWidth="2" />
      <path d="M238 104h40M238 112h26" stroke="#7aa0d8" strokeWidth="2" strokeLinecap="round" />
    </Frame>
  );
}

export const PROCESS_ILLUSTRATIONS = [
  BriefingIllustration,
  ProposalIllustration,
  BuildIllustration,
  DeliveryIllustration,
] as const;
