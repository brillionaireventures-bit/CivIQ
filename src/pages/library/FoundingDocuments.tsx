import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { FOUNDING_DOCUMENTS } from "@/data/library/foundingDocuments";

export default function FoundingDocuments() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar />
      <div className="container max-w-4xl py-12">
        <h1 className="text-3xl font-bold">Founding Documents</h1>
        <p className="mt-2 text-muted-foreground">
          {/* TODO: paste content here */}
          Awaiting source content. {FOUNDING_DOCUMENTS.length} documents loaded.
        </p>
      </div>
    </div>
  );
}
