import { useEffect, useState } from "react";
import { getRepFloorVotes, type LiveFloorVote } from "@/services/votesService";
import { RepVoteRow } from "@/components/repiq/RepVoteRow";

export const RepVotesList = ({ bioguideId }: { bioguideId: string }) => {
  const [votes, setVotes] = useState<LiveFloorVote[] | null>(null);

  useEffect(() => {
    let active = true;
    setVotes(null);
    getRepFloorVotes(bioguideId).then((v) => active && setVotes(v));
    return () => {
      active = false;
    };
  }, [bioguideId]);

  if (votes === null) {
    return (
      <ul className="space-y-2">
        {[0, 1, 2].map((i) => (
          <li key={i} className="h-12 animate-pulse rounded-lg bg-muted/50" />
        ))}
      </ul>
    );
  }
  if (votes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
        No recent floor votes recorded for this member yet.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {votes.map((v) => (
        <RepVoteRow key={v.id} vote={v} />
      ))}
    </ul>
  );
};
