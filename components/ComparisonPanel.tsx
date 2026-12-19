"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Undo2 } from "lucide-react";

import ComparisonButton from "@/components/ComparisonButton";
import { Button } from "@/components/ui/button";

type Side = "left" | "right";

interface ComparisonPanelProps {
  pair: { candidate: string; opponent: string };
  ranked: string[];
  remaining: number;
  answered: number;
  onAnswer: (preferCandidate: boolean) => void;
  onUndo: () => void;
  onStartOver: () => void;
}

const kbdClass =
  "rounded border bg-muted px-1.5 py-0.5 text-xs font-medium text-foreground";

const ComparisonPanel = ({
  pair,
  ranked,
  remaining,
  answered,
  onAnswer,
  onUndo,
  onStartOver,
}: ComparisonPanelProps) => {
  // A chosen button is replaced by the next item, which would drop keyboard
  // focus to the page; after a keyboard choice, the new button on that side
  // takes focus instead.
  const [focusSide, setFocusSide] = useState<Side | null>(null);
  const percent = Math.round((answered / (answered + remaining)) * 100);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey) return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          "input, textarea, select, [contenteditable], [role='dialog'], [role='alertdialog']",
        )
      ) {
        return;
      }
      if (event.ctrlKey || event.metaKey) {
        if (event.key.toLowerCase() === "z" && !event.shiftKey) {
          event.preventDefault();
          setFocusSide(null);
          onUndo();
        }
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setFocusSide(null);
        onAnswer(event.key === "ArrowLeft");
      } else if (event.key === "Backspace") {
        event.preventDefault();
        setFocusSide(null);
        onUndo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onAnswer, onUndo]);

  function choose(side: Side, event: React.MouseEvent) {
    // `detail` is 0 when Enter or Space pressed the button.
    setFocusSide(event.detail === 0 ? side : null);
    onAnswer(side === "left");
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full flex-col items-center gap-4">
        <h2 className="w-full text-left font-serif text-2xl">
          Which one do you prefer?
        </h2>
        <div className="w-full">
          <div
            role="progressbar"
            aria-label="Ranking progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
          >
            <div
              className="h-full rounded-full bg-purple-500 transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {remaining === 1
              ? "Last comparison!"
              : `Up to ${remaining} comparisons left`}
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-4 sm:gap-6">
          <div className="flex">
            <AnimatePresence mode="wait">
              <ComparisonButton
                key={pair.candidate}
                direction="left"
                shortcut="ArrowLeft"
                autoFocus={focusSide === "left"}
                onClick={(event) => choose("left", event)}
              >
                {pair.candidate}
              </ComparisonButton>
            </AnimatePresence>
          </div>
          <div className="flex">
            <AnimatePresence mode="wait">
              <ComparisonButton
                key={pair.opponent}
                direction="right"
                shortcut="ArrowRight"
                autoFocus={focusSide === "right"}
                onClick={(event) => choose("right", event)}
              >
                {pair.opponent}
              </ComparisonButton>
            </AnimatePresence>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {pair.candidate} or {pair.opponent}?
        </p>
        <p className="hidden w-full text-sm text-muted-foreground pointer-fine:block">
          Press <kbd className={kbdClass}>←</kbd> or{" "}
          <kbd className={kbdClass}>→</kbd> to choose,{" "}
          <kbd className={kbdClass}>Backspace</kbd> to undo.
        </p>
        <details className="w-full text-sm">
          <summary className="cursor-pointer text-muted-foreground">
            Ranked so far ({ranked.length})
          </summary>
          <ol className="mt-2 list-inside list-decimal space-y-0.5">
            {ranked.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ol>
        </details>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setFocusSide(null);
              onUndo();
            }}
            disabled={answered === 0}
          >
            <Undo2 />
            Undo
          </Button>
          <Button variant="ghost" onClick={onStartOver}>
            Start over
          </Button>
        </div>
      </div>
    </MotionConfig>
  );
};

export default ComparisonPanel;
