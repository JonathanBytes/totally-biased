"use client";

import { FileText, Share2, Trophy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { encodeSharedList } from "@/lib/shareLink";

type ShareButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "onClick" | "children"
> & {
  items: string[];
  title?: string;
  buttonText?: string;
};

// Opens the native share sheet when there is one, and copies to the clipboard
// otherwise.
async function shareOrCopy(
  data: ShareData,
  copyText: string,
  copiedMessage: string,
) {
  if (navigator.share && navigator.canShare?.(data)) {
    try {
      await navigator.share(data);
      toast.success("Shared successfully!");
      return;
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if (error instanceof Error && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(copyText);
    toast.success(copiedMessage);
  } catch (error) {
    console.error("Failed to copy to clipboard:", error);
    toast.error("Couldn't copy. Please copy it manually.");
  }
}

export function ShareButton({
  items,
  title = "Totally Biased List",
  buttonText,
  variant = "ghost",
  size = buttonText ? "sm" : "icon",
  ...props
}: ShareButtonProps) {
  const shareRanked = () => {
    const url = `${window.location.origin}#i=${encodeSharedList({ items, ranked: true })}`;
    void shareOrCopy(
      {
        title,
        text: "Check out this ranked list I created with Totally Biased!",
        url,
      },
      url,
      "Link copied to clipboard!",
    );
  };

  const sharePlainText = () => {
    const text = items.map((item, index) => `${index + 1}. ${item}`).join("\n");
    void shareOrCopy({ title, text }, text, "Plain text copied to clipboard!");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          title="Share this list"
          aria-label={buttonText ? undefined : "Share this list"}
          {...props}
        >
          <Share2 className="size-4" />
          {buttonText && <span>{buttonText}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="card backdrop-blur-[2px] bg-popover/50"
      >
        <DropdownMenuItem onClick={shareRanked}>
          <Trophy className="size-4 mr-2" />
          Share ranked list
        </DropdownMenuItem>
        <DropdownMenuItem onClick={sharePlainText}>
          <FileText className="size-4 mr-2" />
          Share as plain text
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ShareButton;
