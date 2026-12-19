"use client";

import { useState } from "react";
import Link from "next/link";
import { Authenticated, Unauthenticated } from "convex/react";

import { CopyToClipboardButton } from "@/components/CopyToClipboardButton";
import SaveListDrawer from "@/components/SaveListDrawer";
import { ShareButton } from "@/components/ShareButton";
import { Button } from "@/components/ui/button";
import { saveJson, storageKeys } from "@/lib/storage";

interface ResultsPanelProps {
  items: string[];
  // A list opened from a share link, rather than the user's own result.
  shared: boolean;
  onStartOver: () => void;
  onRankShared: () => void;
}

const headerButtonClass = "cursor-pointer bg-card/5 backdrop-blur-xs card";

const ResultsPanel = ({
  items,
  shared,
  onStartOver,
  onRankShared,
}: ResultsPanelProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <h2 className="text-left text-2xl">
          Here is {shared ? "a" : "your"}{" "}
          <span className="font-bold">totally biased</span> list:
        </h2>
        <div className="flex gap-2">
          <CopyToClipboardButton
            textToCopy={items.join("\n")}
            buttonText="Copy"
            variant="outline"
            size="sm"
            className={headerButtonClass}
          />
          <ShareButton
            items={items}
            buttonText="Share"
            variant="outline"
            size="sm"
            className={headerButtonClass}
          />
        </div>
      </div>
      <ol className="my-4 w-full list-inside list-decimal text-left">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ol>
      <div className="flex w-full flex-wrap justify-end gap-4">
        {shared ? (
          <Button size="sm" onClick={onRankShared}>
            Rank this list
          </Button>
        ) : (
          <>
            <Authenticated>
              <SaveListDrawer
                list={items}
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                hideTrigger
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsDrawerOpen(true)}
              >
                Save list to your account
              </Button>
            </Authenticated>
            <Unauthenticated>
              <Button asChild variant="secondary" size="sm">
                <Link
                  href="/sign-in?redirect_url=/lists"
                  onClick={() => saveJson(storageKeys.unsavedList, items)}
                >
                  Save list to your account
                </Link>
              </Button>
            </Unauthenticated>
            <Button size="sm" onClick={onStartOver}>
              Start over
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default ResultsPanel;
