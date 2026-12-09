/**
 * Staggered animated card wrapper.
 * Uses pure compositor-friendly opacity/translate entrance + subtle hover lift
 * without allocating per-card spring motion values on every mousemove.
 */
import type { Key, ReactNode } from "react";
import { m } from "motion/react";
import { cardVariants } from "../lib/theme";

interface Props {
  index: number;
  className?: string;
  hoverLift?: boolean;
  children: ReactNode;
  /** React 19 no longer widens `key` implicitly, so it must be declared. */
  key?: Key;
}

export default function AnimatedCard({
  index,
  className = "",
  hoverLift = true,
  children,
}: Props) {
  return (
    <m.div
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={cardVariants}
      {...(hoverLift ? { whileHover: { y: -4 } } : {})}
      className={className}
    >
      {children}
    </m.div>
  );
}
