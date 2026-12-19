"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import SetupPanel from "@/components/SetupPanel";
import {
  createSession,
  migrateLegacySession,
  parseSession,
  replaySession,
  type RankingSession,
} from "@/lib/ranking";
import { decodeSharedList } from "@/lib/shareLink";
import { loadJson, removeKey, saveJson, storageKeys } from "@/lib/storage";
import { isStringArray } from "@/lib/utils";

// The comparison screen (framer-motion) and the results screen (save drawer)
// load on demand, so the setup screen ships less JavaScript. Each is fetched in
// the background while the screen before it is showing.
const ComparisonPanel = dynamic(() => import("@/components/ComparisonPanel"), {
  loading: () => <PanelPlaceholder />,
});
const ResultsPanel = dynamic(() => import("@/components/ResultsPanel"), {
  loading: () => <PanelPlaceholder />,
});

type View =
  | { name: "loading" }
  // `shared`: showing a list from a share link, which must not touch the
  // user's own saved progress.
  | { name: "setup"; draft: string[]; shared: boolean }
  | { name: "comparing"; session: RankingSession }
  | { name: "results"; items: string[]; shared: boolean };

const UNDO_TOAST = "undo-start-over";
const RESUME_TOAST = "resume-ranking";

export default function RankingApp() {
  const [view, setView] = useState<View>({ name: "loading" });

  /* eslint-disable react-hooks/set-state-in-effect -- the share link and saved progress exist only in the browser, so they are read after hydration */
  useEffect(() => {
    // A share link wins over saved progress, which stays stored and is
    // offered back instead of being dropped silently.
    function openSharedList(): boolean {
      const shared = readSharedList();
      if (!shared) return false;
      setView(
        shared.ranked
          ? { name: "results", items: shared.items, shared: true }
          : { name: "setup", draft: shared.items, shared: true },
      );
      const session = loadSession();
      if (session) {
        toast("You have a ranking in progress.", {
          id: RESUME_TOAST,
          duration: 10_000,
          action: { label: "Resume", onClick: () => setView(sessionView(session)) },
        });
      }
      return true;
    }

    if (!openSharedList()) {
      const session = loadSession();
      const result = loadResult();
      setView(
        session
          ? sessionView(session)
          : result
            ? { name: "results", items: result, shared: false }
            : { name: "setup", draft: [], shared: false },
      );
    }

    // A link pasted into an open tab changes only the hash.
    const onHashChange = () => {
      openSharedList();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Mirror the user's own progress into storage, so a refresh or a closed tab
  // keeps it, and keep a share link in the URL only while its list is showing.
  useEffect(() => {
    if (view.name === "loading") return;
    if ((view.name === "setup" || view.name === "results") && view.shared) return;
    clearSharedLink();
    if (view.name === "comparing") saveJson(storageKeys.session, view.session);
    else removeKey(storageKeys.session);
    if (view.name === "results") saveJson(storageKeys.result, view.items);
    else removeKey(storageKeys.result);
  }, [view]);

  // Prefetching is best effort: if it fails, the panel loads when shown.
  useEffect(() => {
    if (view.name === "setup") {
      return whenIdle(() => import("@/components/ComparisonPanel").catch(() => {}));
    }
    if (view.name === "comparing") {
      return whenIdle(() => import("@/components/ResultsPanel").catch(() => {}));
    }
  }, [view.name]);

  const answer = useCallback((preferCandidate: boolean) => {
    setView((current) =>
      current.name === "comparing"
        ? sessionView({
            ...current.session,
            answers: [...current.session.answers, preferCandidate],
          })
        : current,
    );
  }, []);

  const undo = useCallback(() => {
    setView((current) =>
      current.name === "comparing" && current.session.answers.length > 0
        ? {
            name: "comparing",
            session: {
              ...current.session,
              answers: current.session.answers.slice(0, -1),
            },
          }
        : current,
    );
  }, []);

  function startRanking(items: string[]) {
    // Ranking a shared list replaces the user's own unfinished ranking, if
    // any, so keep a way back to it.
    const replaced = view.name === "setup" && view.shared ? loadSession() : null;
    toast.dismiss(RESUME_TOAST);
    setView({ name: "comparing", session: createSession(items) });
    if (replaced) {
      toast("Your earlier ranking was replaced.", {
        id: UNDO_TOAST,
        duration: 8000,
        action: { label: "Undo", onClick: () => setView(sessionView(replaced)) },
      });
    } else {
      toast.dismiss(UNDO_TOAST);
    }
  }

  // Going back to setup discards progress, so offer a way back. The setup
  // screen keeps the items so the list can be edited and ranked again.
  function startOver(draft: string[], message: string) {
    const previous = view;
    setView({ name: "setup", draft, shared: false });
    toast(message, {
      id: UNDO_TOAST,
      duration: 8000,
      action: { label: "Undo", onClick: () => setView(previous) },
    });
  }

  const progress = useMemo(
    () => (view.name === "comparing" ? replaySession(view.session) : null),
    [view],
  );

  switch (view.name) {
    case "loading":
      return <PanelPlaceholder />;
    case "setup":
      return (
        <SetupPanel
          key={view.draft.join("\n")}
          initialItems={view.draft}
          onStart={startRanking}
        />
      );
    case "comparing":
      // A finished session is shown as results, so there is always a pair here.
      if (!progress?.pair) return null;
      return (
        <ComparisonPanel
          pair={progress.pair}
          ranked={progress.ranked}
          remaining={progress.remaining}
          answered={view.session.answers.length}
          onAnswer={answer}
          onUndo={undo}
          onStartOver={() => startOver(view.session.items, "Ranking discarded.")}
        />
      );
    case "results":
      return (
        <ResultsPanel
          items={view.items}
          shared={view.shared}
          onStartOver={() => startOver(view.items, "Results cleared.")}
          onRankShared={() =>
            setView({ name: "setup", draft: view.items, shared: true })
          }
        />
      );
  }
}

function sessionView(session: RankingSession): View {
  const { ranked, pair } = replaySession(session);
  return pair
    ? { name: "comparing", session }
    : { name: "results", items: ranked, shared: false };
}

function readSharedList() {
  const { hash } = window.location;
  if (!hash.startsWith("#i=")) return null;
  try {
    return decodeSharedList(hash.slice("#i=".length));
  } catch (error) {
    console.error("Failed to parse items from URL", error);
    return null;
  }
}

function clearSharedLink() {
  const { hash, pathname, search } = window.location;
  if (hash) history.replaceState(null, "", pathname + search);
}

function loadSession(): RankingSession | null {
  const session = parseSession(loadJson(storageKeys.session));
  if (session) return session;
  const migrated = migrateLegacySession(loadJson(storageKeys.legacySession));
  removeKey(storageKeys.legacySession);
  if (migrated) saveJson(storageKeys.session, migrated);
  return migrated;
}

function loadResult(): string[] | null {
  const items = loadJson(storageKeys.result);
  return isStringArray(items) && items.length > 1 ? items : null;
}

function whenIdle(task: () => void): () => void {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(task);
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(task, 200);
  return () => clearTimeout(id);
}

function PanelPlaceholder() {
  return (
    <div
      role="status"
      className="h-72 w-full animate-pulse rounded-xl border bg-card/5 motion-reduce:animate-none"
    >
      <span className="sr-only">Loading…</span>
    </div>
  );
}
