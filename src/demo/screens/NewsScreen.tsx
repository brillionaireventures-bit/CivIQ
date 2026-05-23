import { useState } from "react";
import { useDemo } from "../DemoContext";
import { LiveNewsList } from "@/components/news/LiveNewsList";

const categories = [
  "All",
  "Healthcare",
  "Education",
  "Climate",
  "Civil Rights",
  "Tech",
  "Defense",
  "Economy",
] as const;
type Cat = (typeof categories)[number];

export const NewsScreen = () => {
  const [cat, setCat] = useState<Cat>("All");
  useDemo();

  const source =
    cat === "All"
      ? ({ mode: "civic" } as const)
      : ({ mode: "topic", topic: cat } as const);

  return (
    <div className="flex h-full flex-col">
      <header className="px-5 pt-12 pb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Newsroom
        </p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          Today's politics, no spin
        </h1>
      </header>

      <div className="flex gap-1.5 overflow-x-auto px-5 pb-3">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition ${
              cat === c
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-24">
        <LiveNewsList source={source} limit={20} />
      </div>
    </div>
  );
};
