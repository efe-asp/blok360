import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { useApartment } from "./context";
export const COUNT_DURATION = 1.2;
export const STAGGER_DELAY = 0.05;
export function NumberValue({
  value,
  money = false,
  percent = false,
}: {
  value: number;
  money?: boolean;
  percent?: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const { reduced } = useApartment();
  const preference = useReducedMotion();
  useEffect(() => {
    if (reduced || preference) {
      setCurrent(value);
      return;
    }
    const animation = animate(0, value, {
      duration: COUNT_DURATION,
      ease: "easeOut",
      onUpdate: setCurrent,
    });
    return () => animation.stop();
  }, [value, reduced, preference]);
  return (
    <>
      {money ? "₺" : percent ? "%" : ""}
      {Math.round(current).toLocaleString("tr-TR")}
    </>
  );
}
export function Panel({
  children,
  className = "",
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
}) {
  const { reduced } = useApartment();
  const preference = useReducedMotion();
  const off = reduced || preference;
  return (
    <motion.section
      className={`glass-card b-panel ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: off ? 0 : 0.18 }}
    >
      <motion.div
        className="panel-content"
        initial={{ opacity: 0, y: off ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: off ? 0 : 0.15 + index * STAGGER_DELAY, duration: off ? 0 : 0.4 }}
      >
        {children}
      </motion.div>
    </motion.section>
  );
}
export function AnimatedFill({ value, className = "" }: { value: number; className?: string }) {
  const { reduced } = useApartment();
  const preference = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: value / 100 }}
      transition={{ duration: reduced || preference ? 0 : COUNT_DURATION, ease: "easeOut" }}
    />
  );
}
export function AnimatedBar({ value, className = "" }: { value: number; className?: string }) {
  const { reduced } = useApartment();
  const preference = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: value / 100 }}
      transition={{ duration: reduced || preference ? 0 : COUNT_DURATION, ease: "easeOut" }}
    />
  );
}
