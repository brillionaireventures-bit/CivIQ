import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { PRESIDENTS } from "@/data/library/presidents";

export default function PresidentsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar />
      <div className="container max-w-4xl py-12">
        <h1 className="text-3xl font-bold">Presidents of the United States</h1>
        <p className="mt-2 text-muted-foreground">
          {/* TODO: paste content here */}
          Awaiting source content. {PRESIDENTS.length} presidents loaded.
        </p>
      </div>
    </div>
  );
}
