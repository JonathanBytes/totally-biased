"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Authenticated, AuthLoading, useQuery } from "convex/react";

import ListCard from "@/components/ListCard";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { MAX_LISTS_PER_USER } from "@/convex/limits";
import { loadJson, removeKey, storageKeys } from "@/lib/storage";
import { isStringArray } from "@/lib/utils";

// Only needed right after signing in to save a list, so it loads on demand.
const SaveListDrawer = dynamic(() => import("@/components/SaveListDrawer"));

export default function SavedLists() {
  return (
    <>
      <AuthLoading>
        <ListsSkeleton />
      </AuthLoading>
      <Authenticated>
        <Content />
      </Authenticated>
    </>
  );
}

function Content() {
  const lists = useQuery(api.sortedLists.getForCurrentUser);
  const [unsavedList, setUnsavedList] = useState<string[] | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const stored = loadJson(storageKeys.unsavedList);
    if (isStringArray(stored) && stored.length > 0) {
      // Reads browser-only storage once on mount; must run after hydration.
      /* eslint-disable react-hooks/set-state-in-effect */
      setUnsavedList(stored);
      setIsDrawerOpen(true);
      /* eslint-enable react-hooks/set-state-in-effect */
    } else {
      removeKey(storageKeys.unsavedList);
    }
  }, []);

  if (lists === undefined) {
    return <ListsSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6">
      {unsavedList && (
        <SaveListDrawer
          list={unsavedList}
          isOpen={isDrawerOpen}
          onClose={() => {
            setIsDrawerOpen(false);
            removeKey(storageKeys.unsavedList);
          }}
          hideTrigger
        />
      )}
      <p className="text-center text-sm text-muted-foreground">
        {lists.length} of {MAX_LISTS_PER_USER} lists saved
      </p>
      {lists.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="flex flex-wrap items-start justify-center gap-4">
          {lists.map((list) => (
            <li key={list._id} className="min-w-[300px]">
              <ListCard list={list} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border bg-card/5 px-6 py-10 text-center backdrop-blur-[2px]">
      <p className="font-serif text-xl">No saved lists yet</p>
      <p className="text-sm text-muted-foreground">
        Rank something, then save it to your account to find it here.
      </p>
      <Button asChild className="mt-2">
        <Link href="/">Rank a list</Link>
      </Button>
    </div>
  );
}

function ListsSkeleton() {
  return (
    // Offset by the "N of 10 lists saved" line, so the cards don't jump.
    <div role="status" className="flex flex-wrap justify-center gap-4 pt-11">
      <span className="sr-only">Loading your lists…</span>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="h-64 w-[300px] animate-pulse rounded-xl border bg-card/5 motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}
