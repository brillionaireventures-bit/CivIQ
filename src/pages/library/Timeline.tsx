import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { US_HISTORY_EVENTS } from "@/data/library/usHistory";

export default function Timeline() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar />
      <div className="container max-w-4xl py-12">
        <h1 className="text-3xl font-bold">U.S. History Timeline</h1>
        <p className="mt-2 text-muted-foreground">
          {/* TODO: paste content here */}
          Awaiting source content. {US_HISTORY_EVENTS.length} events loaded.
        </p>
      </div>
    </div>
  );
}
