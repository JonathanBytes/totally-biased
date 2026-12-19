"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// Shown instead of Next's generic error screen when a page crashes, including
// when a lazily loaded panel fails to download.
export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex max-w-md flex-col items-center gap-4 text-center">
      <h2 className="font-serif text-2xl">Something went wrong</h2>
      <p className="text-muted-foreground">
        Reload the page to try again. Rankings in progress are kept in this
        browser.
      </p>
      {/* A reload also refetches code that failed to download, which reset() would not. */}
      <Button onClick={() => window.location.reload()}>Reload page</Button>
    </div>
  );
}
