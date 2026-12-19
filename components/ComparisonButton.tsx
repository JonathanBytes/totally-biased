"use client";

import { motion } from "framer-motion";

interface ComparisonButtonProps {
  children: React.ReactNode;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  direction: "left" | "right";
  shortcut: string;
  autoFocus?: boolean;
}

const ComparisonButton = ({
  children,
  onClick,
  direction,
  shortcut,
  autoFocus,
}: ComparisonButtonProps) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      autoFocus={autoFocus}
      aria-keyshortcuts={shortcut}
      className="min-h-24 w-full cursor-pointer whitespace-normal break-words rounded-md bg-foreground px-3 py-4 text-lg leading-snug text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-xl"
      initial={{ opacity: 0, x: 0, scale: 0.3 }}
      animate={{
        opacity: 1,
        x: 0,
        scale: 1,
        transition: {
          type: "spring",
          duration: 0.4,
          bounce: 0.3,
        },
      }}
      exit={{
        opacity: 0,
        x: direction === "left" ? -200 : 200,
        scale: 0.8,
        transition: {
          duration: 0.2,
          ease: "easeInOut",
        },
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </motion.button>
  );
};

export default ComparisonButton;
