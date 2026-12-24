"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";

export function HeroMark() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 120, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 120, damping: 20 });
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 700], [0, 18]);
  const markRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);

  useEffect(() => {
    const node = markRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setLive(Boolean(entry?.isIntersecting)), { rootMargin: "40px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !live) return;
    const onMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 16;
      const y = (event.clientY / window.innerHeight - 0.5) * -12;
      rotateY.set(x);
      rotateX.set(y);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduce, live, rotateX, rotateY]);

  return (
    <motion.div
      ref={markRef}
      className="relative z-10 mx-auto h-[min(58vw,16.5rem)] w-[min(52vw,15rem)] lg:h-[20rem] lg:w-[18rem]"
      style={reduce ? undefined : { rotateX: springX, rotateY: springY, y: parallaxY, transformPerspective: 900 }}
    >
      <div className="absolute inset-[18%] rounded-full bg-[#22d3ee]/20 blur-3xl" />
      <motion.div
        className="relative h-full w-full"
        animate={reduce || !live ? undefined : { y: [0, -12, 0], rotate: [0, 2.4, 0] }}
        transition={reduce || !live ? undefined : { duration: 10.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Image
          src="/brand/energon-e-3d-hero.webp"
          alt={t("brand.markAlt")}
          width={1600}
          height={1600}
          priority
          className="relative h-full w-full object-contain"
        />
      </motion.div>
    </motion.div>
  );
}
