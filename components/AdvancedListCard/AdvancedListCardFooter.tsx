import React from "react";
import { formatRelativeTime } from "@/lib/utils";
import { CopyToClipboardButton } from "../CopyToClipboardButton";
import { DeleteListButton } from "../DeleteListButton";
import { ShareButton } from "../ShareButton";

interface AdvancedListCardFooterProps {
  items: string[];
  title: string;
  updatedAt: number;
  onDelete: () => void;
}

/**
 * Footer component for the AdvancedListCard
 * Displays update time, copy, share, and delete actions
 */
export const AdvancedListCardFooter = React.memo<AdvancedListCardFooterProps>(
  function AdvancedListCardFooter({ items, title, updatedAt, onDelete }) {
    return (
      <div className="flex mt-4 w-full justify-between items-center">
        <p className="text-xs text-muted-foreground">
          Updated: {formatRelativeTime(updatedAt)}
        </p>
        <div className="flex items-center">
          <CopyToClipboardButton
            textToCopy={items.join("\n")}
            variant="ghost"
            size="icon"
          />
          <ShareButton items={items} title={title} className="text-primary" />
          <DeleteListButton onDelete={onDelete} />
        </div>
      </div>
    );
  }
);
