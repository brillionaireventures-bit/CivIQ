import { useEffect, useState } from "react";
import { getMemberBio, type MemberBio } from "@/services/legislatorProfileService";

/** Short biography for a member of Congress, from Wikipedia. */
export const RepBio = ({ bioguideId, fallback }: { bioguideId: string; fallback?: string }) => {
  const [bio, setBio] = useState<MemberBio | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    setBio(undefined);
    getMemberBio(bioguideId).then((b) => active && setBio(b));
    return () => {
      active = false;
    };
  }, [bioguideId]);

  if (bio === undefined) {
    return (
      <div className="space-y-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-3 animate-pulse rounded bg-muted/50" />
        ))}
      </div>
    );
  }
  if (!bio) {
    return fallback ? <p className="text-xs leading-relaxed text-foreground/90">{fallback}</p> : null;
  }
  return (
    <div>
      <p className="text-xs leading-relaxed text-foreground/90">{bio.text}</p>
      {bio.sourceUrl && (
        <a
          href={bio.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-[10px] text-muted-foreground underline"
        >
          Source: Wikipedia
        </a>
      )}
    </div>
  );
};
