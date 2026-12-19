"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CornerDownLeft, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { exampleLists } from "@/lib/exampleLists";
import { parseListInput } from "@/lib/listInput";

interface SetupPanelProps {
  initialItems: string[];
  onStart: (items: string[]) => void;
}

const subscribeToNothing = () => () => {};

const SetupPanel = ({ initialItems, onStart }: SetupPanelProps) => {
  const [input, setInput] = useState(() => initialItems.join("\n"));
  const items = useMemo(() => parseListInput(input), [input]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isMac = useSyncExternalStore(
    subscribeToNothing,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => false,
  );

  // The textarea grows with its content through CSS field-sizing; browsers
  // without it are sized by hand.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea || CSS.supports("field-sizing", "content")) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [input]);

  function start() {
    if (items.length < 2) {
      toast.error("Add at least two different items to compare.");
      return;
    }
    onStart(items);
  }

  function replaceInput(text: string) {
    setInput(text);
    textareaRef.current?.focus();
  }

  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        start();
      }}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor="item-list">Type your list to rank</Label>
        <p id="item-list-hint" className="text-sm text-muted-foreground">
          One item per line, or separate them with commas.
        </p>
      </div>
      <div className="card relative rounded-md backdrop-blur-[2px]">
        <Textarea
          ref={textareaRef}
          id="item-list"
          aria-describedby="item-list-hint"
          className="max-h-[60vh] resize-none overflow-y-auto rounded-md pr-10"
          placeholder={"Pizza\nTacos\nRamen"}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              start();
            }
          }}
          autoFocus
        />
        {input && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 size-6 hover:bg-neutral-200 dark:hover:bg-neutral-700"
            onClick={() => replaceInput("")}
            aria-label="Clear list"
            title="Clear list"
          >
            <X className="size-3" />
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
        <p className="mr-auto text-sm text-muted-foreground">
          {items.length < 2
            ? "Add at least two items"
            : `${items.length} items`}
        </p>
        <p className="hidden text-sm text-neutral-500 pointer-fine:block">
          {isMac ? "⌘" : "Ctrl"} + Enter
        </p>
        <Button
          type="submit"
          disabled={items.length < 2}
          className="h-fit py-0.5 shadow-md shadow-cyan-500/50 dark:shadow-cyan-500/30 border-2 border-neutral-900 hover:border-neutral-700 dark:border-neutral-400 cursor-pointer flex items-center justify-center gap-2"
        >
          Start
          <CornerDownLeft />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Or try an example:</span>
        {exampleLists.map((example) => (
          <Button
            key={example.name}
            type="button"
            variant="outline"
            size="sm"
            className="card cursor-pointer rounded-full bg-card/5 backdrop-blur-xs"
            onClick={() => replaceInput(example.items.join("\n"))}
          >
            <span aria-hidden="true">{example.emoji}</span>
            {example.name}
          </Button>
        ))}
      </div>
    </form>
  );
};

export default SetupPanel;
