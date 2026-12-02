import { useEffect, useState, type ReactNode } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
export const COUNT_DURATION = 1.2;
export function Count({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const [number, setNumber] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      setNumber(value);
      return;
    }
    const control = animate(0, value, {
      duration: COUNT_DURATION,
      ease: "easeOut",
      onUpdate: setNumber,
    });
    return () => control.stop();
  }, [value, reduced]);
  return (
    <>
      {prefix}
      {number.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </>
  );
}
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduced ? 0 : delay * 0.05, duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}
export function Fill({ value, className = "" }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ width: "0%" }}
      animate={{ width: `${value}%` }}
      transition={{ duration: reduced ? 0 : COUNT_DURATION, ease: "easeOut" }}
    />
  );
}
