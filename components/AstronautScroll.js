"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const ASTRONAUT_PATH = "/lottie/space boy developer.json";

/**
 * Small scroll-reactive astronaut built from the existing Lottie asset.
 *
 * It is decorative (aria-hidden), pointer-events-none, and only appears on
 * larger screens after the visitor starts scrolling. Reduced-motion visitors
 * never load the animation at all.
 */
export default function AstronautScroll() {
  const { settings } = useSiteSettings();
  const reduceMotion = usePrefersReducedMotion();
  const pathname = usePathname();
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const onDashboard = pathname?.startsWith("/admin");

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");

    const update = () => setIsLargeScreen(query.matches);
    update();
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  const enabled =
    settings.animations.astronautEnabled === true &&
    !reduceMotion &&
    !failed &&
    !onDashboard &&
    isLargeScreen;

  const { scrollYProgress } = useScroll();
  const rawOpacity = useTransform(
    scrollYProgress,
    [0, 0.04, 0.16, 0.92, 1],
    [0, 0, 0.85, 0.85, 0]
  );
  const rawY = useTransform(scrollYProgress, [0, 1], [26, -34]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-4, 5]);
  const opacity = useSpring(rawOpacity, { stiffness: 90, damping: 24 });
  const y = useSpring(rawY, { stiffness: 90, damping: 24 });

  useEffect(() => {
    if (!enabled) return undefined;

    const node = containerRef.current;
    if (!node) return undefined;

    let cancelled = false;
    let animation;

    import("lottie-web")
      .then((module) => {
        if (cancelled) return;

        const lottie = module.default ?? module;
        animation = lottie.loadAnimation({
          container: node,
          renderer: "svg",
          loop: true,
          autoplay: true,
          path: encodeURI(ASTRONAUT_PATH),
        });
        animation.setSpeed(0.55);
        animation.addEventListener("data_failed", () => {
          if (!cancelled) setFailed(true);
        });
      })
      .catch((error) => {
        console.error("Could not load the astronaut animation.", error);
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      animation?.destroy();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity, y, rotate }}
      className="pointer-events-none fixed bottom-5 right-4 z-30 hidden w-28 md:block lg:bottom-10 lg:right-8 lg:w-36"
    >
      <div className="absolute inset-0 -z-10 scale-125 rounded-full bg-violet-500/10 blur-2xl" />
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [0, 1.5, 0] }}
        transition={{
          duration: 6.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="[&_svg]:pointer-events-none"
      >
        <div ref={containerRef} className="h-28 w-28 lg:h-36 lg:w-36" />
      </motion.div>
    </motion.div>
  );
}
