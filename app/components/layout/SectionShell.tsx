import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Rise } from "@/app/components/animations/Rise";

export type SectionTone = "default" | "muted" | "contrast";

const toneClasses: Record<SectionTone, string> = {
  default: "bg-transparent",
  muted: "bg-transparent",
  contrast: "bg-transparent",
};

interface SectionShellProps {
  id?: string;
  tone?: SectionTone;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  labelledBy?: string;
  /** Skip top border on first sections after hero */
  bordered?: boolean;
}

export function SectionShell({
  id,
  tone = "default",
  children,
  className,
  containerClassName,
  labelledBy,
}: SectionShellProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "relative z-10 section-padding overflow-visible scroll-mt-28",
        toneClasses[tone],
        className
      )}
    >
      <div className={cn("container relative z-10 max-w-[1440px]", containerClassName)}>
        {children}
      </div>
    </section>
  );
}

interface SectionHeaderProps {
  index?: string;
  label: string;
  title: ReactNode;
  subtitle?: ReactNode;
  className?: string;
  align?: "left" | "split";
}

export function SectionHeader({
  title,
  subtitle,
  className,
  align = "left",
  label,
}: SectionHeaderProps) {
  if (align === "split") {
    return (
      <header className={cn("mb-10 sm:mb-14 md:mb-16", className)}>
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-5 min-w-0">
            {label ? <p className="editorial-label mb-4">{label}</p> : null}
            <Rise>
              <h2 className="headline-lg">{title}</h2>
            </Rise>
          </div>
          {subtitle && (
            <div className="lg:col-span-7 text-[var(--ink-soft)] text-[17px] leading-[1.47] max-w-xl lg:max-w-none lg:ml-auto">
              {subtitle}
            </div>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className={cn("mb-10 sm:mb-14 md:mb-16 max-w-3xl", className)}>
      {label ? <p className="editorial-label mb-4">{label}</p> : null}
      <Rise>
        <h2 className="headline-lg">{title}</h2>
      </Rise>
      {subtitle && (
        <div className="text-[var(--ink-soft)] text-[17px] mt-4 leading-[1.47]">
          {subtitle}
        </div>
      )}
    </header>
  );
}

interface SectionBlockProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

/** Bordered inner panel to group related content within a section */
export function SectionBlock({ children, className, title }: SectionBlockProps) {
  return (
    <div className={cn("rounded-[28px] bg-white p-7 sm:p-8 md:p-10", className)}>
      {title && <p className="editorial-label mb-4 sm:mb-5">{title}</p>}
      {children}
    </div>
  );
}
