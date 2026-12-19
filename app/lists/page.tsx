import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import SavedLists from "@/components/SavedLists";

export const metadata: Metadata = {
  title: "My lists | Totally biased",
};

const breadcrumbItems = [
  { name: "Home", url: "https://rank.jonathanbytes.com" },
  { name: "My Lists" },
];

export default function ListsPage() {
  return (
    <div className="flex w-full max-w-5xl flex-col gap-2">
      <BreadcrumbSchema items={breadcrumbItems} />
      <h1 className="text-center font-serif text-3xl">My lists</h1>
      <SavedLists />
    </div>
  );
}
