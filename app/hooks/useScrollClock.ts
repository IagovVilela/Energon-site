"use client";

import { useEffect, useRef } from "react";
import { subscribeScroll, type ScrollFrame } from "@/lib/scroll-clock";

export function useScrollClock(onFrame: (frame: ScrollFrame) => void) {
  const frameRef = useRef(onFrame);
  frameRef.current = onFrame;

  useEffect(() => {
    return subscribeScroll((frame) => frameRef.current(frame));
  }, []);
}
