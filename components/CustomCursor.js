"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const HOVER_TARGET =
  "a, button, input, textarea, select, summary, [role='button'], [data-cursor='hover']";

/**
 * Desktop-only cursor companion.
 *
 * The native cursor is never hidden, and the layer is pointer-events-none, so
 * clicking, scrolling, text selection and keyboard access are unaffected.
 */
export default function CustomCursor() {
  const { settings } = useSiteSettings();
  const reduceMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const glowX = useMotionValue(-100);
  const glowY = useMotionValue(-100);

  const dotSpringX = useSpring(dotX, {
    stiffness: 900,
    damping: 50,
    mass: 0.25,
  });
  const dotSpringY = useSpring(dotY, {
    stiffness: 900,
    damping: 50,
    mass: 0.25,
  });
  const glowSpringX = useSpring(glowX, {
    stiffness: 220,
    damping: 30,
    mass: 0.5,
  });
  const glowSpringY = useSpring(glowY, {
    stiffness: 220,
    damping: 30,
    mass: 0.5,
  });

  useEffect(() => {
    if (settings.animations.cursorEnabled === false) return undefined;

    const handleMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      dotX.set(event.clientX);
      dotY.set(event.clientY);
      glowX.set(event.clientX);
      glowY.set(event.clientY);
      setVisible(true);

      const target = event.target;
      setHovering(
        Boolean(
          target instanceof Element && target.closest(HOVER_TARGET)
        )
      );
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    document.addEventListener("pointerenter", handleEnter);
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
      document.removeEventListener("pointerenter", handleEnter);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dotX, dotY, glowX, glowY, settings.animations.cursorEnabled]);

  if (
    reduceMotion ||
    settings.animations.cursorEnabled === false ||
    settings.animations.cursorStyle === "none"
  ) {
    return null;
  }

  const glowStyle = settings.animations.cursorStyle === "dot";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] hidden overflow-hidden [@media(pointer:fine)]:block"
    >
      <motion.div
        className="absolute left-0 top-0"
        style={{ x: glowSpringX, y: glowSpringY }}
      >
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2"
          animate={{
            opacity: visible ? (hovering ? 0.9 : 0.5) : 0,
            scale: pressed ? 0.75 : hovering ? 1.55 : 1,
          }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {glowStyle ? (
            <div className="h-9 w-9 rounded-full bg-violet-500/20 blur-md" />
          ) : (
            <div className="h-16 w-16 rounded-full border border-violet-400/50 bg-violet-500/10 shadow-[0_0_28px_rgba(139,92,246,0.45)]" />
          )}
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute left-0 top-0"
        style={{ x: dotSpringX, y: dotSpringY }}
      >
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2"
          animate={{
            opacity: visible ? 1 : 0,
            scale: pressed ? 0.65 : hovering ? 0.8 : 1,
          }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          <div className="h-1.5 w-1.5 rounded-full bg-violet-200 shadow-[0_0_12px_rgba(196,181,253,0.9)]" />
        </motion.div>
      </motion.div>
    </div>
  );
}
