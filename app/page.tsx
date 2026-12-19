import RankingApp from "@/components/RankingApp";

// The heading and tagline render on the server, so they are in the first
// paint; the interactive part hydrates below them.
export default function Home() {
  return (
    <>
      <section className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-5xl font-bold sm:text-7xl">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-purple-500 to-cyan-500">
            Totally biased
          </span>
        </h1>
        <p className="max-w-xl text-balance">
          A{" "}
          <span className="font-mono text-sm dark:bg-neutral-700 dark:text-neutral-300 bg-neutral-100 text-neutral-900 rounded px-1">
            subjective sort
          </span>{" "}
          app to rank by taste, bias, and gut instinct.
        </p>
      </section>
      <section className="w-full max-w-2xl">
        <RankingApp />
      </section>
    </>
  );
}
