import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { useApartment } from "./context";
import {
  COUNT_DURATION,
  STAGGER_DELAY,
  LIST_STAGGER_DELAY,
  FRAME_DELAY,
  entranceGroup,
  entranceItem,
} from "./motion-config";
export { COUNT_DURATION, STAGGER_DELAY, LIST_STAGGER_DELAY } from "./motion-config";
export function useMotionOff() {
  const { reduced } = useApartment();
  const preference = useReducedMotion();
  return Boolean(reduced || preference);
}
export function CountUpNumber({
  value,
  money = false,
  percent = false,
}: {
  value: number;
  money?: boolean;
  percent?: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const off = useMotionOff();
  useEffect(() => {
    if (off) {
      setCurrent(value);
      return;
    }
    setCurrent(0);
    const animation = animate(0, value, {
      duration: COUNT_DURATION,
      ease: "easeOut",
      onUpdate: setCurrent,
    });
    return () => animation.stop();
  }, [value, off]);
  return (
    <span className="b-count-number" data-count-target={value}>
      {money ? "₺" : percent ? "%" : ""}
      {current.toLocaleString("tr-TR", {
        maximumFractionDigits: money && !Number.isInteger(value) ? 2 : 0,
      })}
    </span>
  );
}
export const NumberValue = CountUpNumber;
export function PageTransition({
  children,
  activeTab,
}: {
  children: ReactNode;
  activeTab: string;
}) {
  const off = useMotionOff();
  return (
    <motion.div
      className="b-page-transition"
      data-active-tab={activeTab}
      initial="hidden"
      animate="visible"
      exit={{ opacity: off ? 1 : 0, transition: { duration: off ? 0 : 0.1 } }}
      variants={entranceGroup(off)}
    >
      {children}
    </motion.div>
  );
}
export function Entrance({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const off = useMotionOff();
  return (
    <motion.div className={className} variants={entranceItem(off)}>
      {children}
    </motion.div>
  );
}
export function EntranceGroup({
  children,
  className = "",
  list = false,
}: {
  children: ReactNode;
  className?: string;
  list?: boolean;
}) {
  const off = useMotionOff();
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={entranceGroup(off, list)}
    >
      {children}
    </motion.div>
  );
}
export function AnimatedRow({ children, index = 0 }: { children: ReactNode; index?: number }) {
  const off = useMotionOff();
  return (
    <motion.tr
      data-entrance-index={index}
      initial={off ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: off ? 0 : FRAME_DELAY + index * LIST_STAGGER_DELAY,
        duration: off ? 0 : 0.35,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.tr>
  );
}
export function Panel({
  children,
  className = "",
  index = 0,
  list = false,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
  list?: boolean;
}) {
  const off = useMotionOff();
  return (
    <motion.section
      className={`glass-card b-panel ${className}`}
      data-entrance-index={index}
      initial={{ opacity: off ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: off ? 0 : 0.12 }}
    >
      <motion.div
        className="panel-content"
        initial={off ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: off ? 0 : FRAME_DELAY + index * (list ? LIST_STAGGER_DELAY : STAGGER_DELAY),
          duration: off ? 0 : 0.35,
        }}
      >
        {children}
      </motion.div>
    </motion.section>
  );
}
export function AnimatedFill({ value, className = "" }: { value: number; className?: string }) {
  const off = useMotionOff();
  return (
    <motion.div
      className={className}
      initial={{ scaleX: off ? value / 100 : 0 }}
      animate={{ scaleX: value / 100 }}
      transition={{ duration: off ? 0 : COUNT_DURATION, ease: "easeOut" }}
    />
  );
}
export function AnimatedBar({ value, className = "" }: { value: number; className?: string }) {
  const off = useMotionOff();
  return (
    <motion.div
      className={className}
      data-bar-target={value}
      initial={{ scaleY: off ? value / 100 : 0 }}
      animate={{ scaleY: value / 100 }}
      transition={{ duration: off ? 0 : COUNT_DURATION, ease: "easeOut" }}
    />
  );
}
