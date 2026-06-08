import { useNavigate } from "react-router-dom";

export interface LeaderOfDay {
  bioguideId: string;
  name: string;
  title: string;
  state: string;
  party: string;
  photo: string;
  recentActions: string[];
}

const partyColor = (p: string) => {
  const u = p[0]?.toUpperCase();
  if (u === "D") return "#1D6FE8";
  if (u === "R") return "#E0653D";
  return "#9CA3AF";
};

export const LeaderOfTheDay = ({ leader, topicSlug }: { leader: LeaderOfDay; topicSlug: string }) => {
  const navigate = useNavigate();
  const pc = partyColor(leader.party);

  return (
    <section
      className="relative overflow-hidden rounded-2xl"
      style={{ background: "#111827", border: "1px solid #1E2D45" }}
    >
      <div
        className="absolute right-3 top-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-bold"
        style={{ background: `${pc}22`, color: pc, border: `1px solid ${pc}` }}
      >
        {leader.party[0]?.toUpperCase() ?? "I"}
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-[140px_minmax(0,1fr)]">
        <div
          className="relative h-[160px] w-full overflow-hidden rounded-xl sm:h-[180px] sm:w-[140px]"
          style={{ background: "#0A0E1A" }}
        >
          {leader.photo ? (
            <>
              <img
                src={leader.photo}
                alt={leader.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(90deg, rgba(10,14,26,0.55) 0%, rgba(10,14,26,0) 60%)" }}
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-4xl" style={{ color: "#1E2D45" }}>
              👤
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#1D6FE8" }}>
            Leader of the Day
          </p>
          <h2
            className="mt-1 break-words text-xl leading-tight"
            style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, color: "#F9FAFB" }}
          >
            {leader.name}
          </h2>
          <p
            className="text-[13px]"
            style={{ color: "#D1D5DB", fontFamily: "'DM Sans', sans-serif", fontWeight: 400 }}
          >
            {leader.title}
          </p>
          {leader.state && (
            <p
              className="text-[12px]"
              style={{ color: "#9CA3AF", fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}
            >
              {leader.state}
            </p>
          )}

          <ul className="mt-3 space-y-1.5">
            {leader.recentActions.map((a, i) => (
              <li
                key={i}
                className="flex gap-2 text-[12px]"
                style={{ color: "#D1D5DB", fontFamily: "'DM Sans', sans-serif" }}
              >
                <span style={{ color: "#1D6FE8" }}>▸</span>
                <span className="line-clamp-2 min-w-0 flex-1">{a}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => leader.bioguideId && navigate(`/repiq/${leader.bioguideId}`)}
              disabled={!leader.bioguideId}
              className="rounded-lg px-3.5 py-2 text-[13px] font-semibold transition hover:opacity-90 disabled:opacity-40"
              style={{ background: "transparent", color: "#1D6FE8", border: "1px solid #1D6FE8" }}
            >
              View Record
            </button>
            <button
              onClick={() => navigate(`/quiz?topic=${topicSlug}`)}
              className="rounded-lg px-3.5 py-2 text-[13px] font-semibold transition hover:opacity-90"
              style={{ background: "#1D6FE8", color: "#FFFFFF" }}
            >
              Take Quiz
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
