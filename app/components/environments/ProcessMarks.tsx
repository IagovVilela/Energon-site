type MarkProps = { className?: string };

function BriefingMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="11" y="8" width="26" height="32" rx="6" fill="none" stroke="white" strokeWidth="2.2" />
      <path d="M18 8.5h12v5.5H18z" fill="white" />
      <path d="M17 22h14M17 28h14M17 34h9" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function ProposalMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="9" y="12" width="22" height="26" rx="4" fill="none" stroke="white" strokeWidth="2.2" />
      <path d="M27 10l11 11-14 14-6 1.5 1.5-6z" fill="none" stroke="white" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M33.5 14.5l4 4" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function BuildMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="8" y="26" width="14" height="14" rx="3" fill="white" />
      <rect x="26" y="26" width="14" height="14" rx="3" fill="none" stroke="white" strokeWidth="2.2" />
      <rect x="17" y="8" width="14" height="14" rx="3" fill="none" stroke="white" strokeWidth="2.2" />
    </svg>
  );
}

function DeliveryMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="14" fill="none" stroke="white" strokeWidth="2.2" />
      <path d="M17 24.5l5 5 9-11" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const PROCESS_MARKS = [BriefingMark, ProposalMark, BuildMark, DeliveryMark] as const;
