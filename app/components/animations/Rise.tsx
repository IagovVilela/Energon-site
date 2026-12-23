"use client";

import { ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useScrollClock } from "@/app/hooks/useScrollClock";

export function Rise({
  children,
  className,
  delay = "0s",
}: {
  children: ReactNode;
  className?: string;
  delay?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useScrollClock(() => {
    const node = ref.current;
    if (!node || shown) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || node.getBoundingClientRect().top <= window.innerHeight * 0.72) {
      setShown(true);
    }
  });

  return (
    <div
      ref={ref}
      className={cn("rise", shown && "is-in", className)}
      style={{ ["--rise-delay" as string]: delay }}
    >
      <div className="mask-line">
        <div className="rise-line">{children}</div>
      </div>
    </div>
  );
}
