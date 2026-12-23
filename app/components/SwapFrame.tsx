"use client";

import { ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function SwapFrame({
  activeKey,
  items,
  className,
  reduce,
}: {
  activeKey: string;
  items: Array<{ key: string; node: ReactNode }>;
  className?: string;
  reduce?: boolean | null;
  mode?: "media" | "text";
}) {
  const [shown, setShown] = useState(activeKey);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduce) {
      setShown(activeKey);
      setVisible(true);
      return;
    }
    if (activeKey === shown) {
      setVisible(true);
      return;
    }
    setVisible(false);
    const timer = window.setTimeout(() => {
      setShown(activeKey);
      setVisible(true);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeKey, shown, reduce]);

  const item = items.find((entry) => entry.key === shown) ?? items[0];

  return (
    <div className={cn("relative", className)}>
      <div
        style={{
          opacity: visible ? 1 : 0,
          transition: reduce ? "none" : "opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {item?.node}
      </div>
    </div>
  );
}
