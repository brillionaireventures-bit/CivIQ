import { useNavigate } from "react-router-dom";

export const QuizOfferCTA = ({
  leaderName,
  topicTitle,
  topicSlug,
}: {
  leaderName: string;
  topicTitle: string;
  topicSlug: string;
}) => {
  const navigate = useNavigate();
  return (
    <section
      className="flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center"
      style={{ background: "#0A0E1A", borderLeft: "3px solid #1D6FE8", border: "1px solid #1E2D45" }}
    >
      <p className="flex-1 text-[13px]" style={{ color: "#E5E7EB", fontFamily: "'DM Sans', sans-serif" }}>
        <span style={{ color: "#F9FAFB", fontWeight: 600 }}>{leaderName}</span> challenged you to learn about{" "}
        <span style={{ color: "#1D6FE8", fontWeight: 600 }}>{topicTitle}</span>. How well do you know the issue?
      </p>
      <button
        onClick={() => navigate(`/quiz?topic=${topicSlug}`)}
        className="rounded-lg px-4 py-2 text-[13px] font-semibold transition hover:opacity-90"
        style={{ background: "#1D6FE8", color: "#FFFFFF" }}
      >
        Start Quiz
      </button>
    </section>
  );
};
