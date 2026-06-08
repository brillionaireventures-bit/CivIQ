import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { FeedApp } from "@/feed/FeedApp";

const QuizPage = () => {
  const [params] = useSearchParams();
  const topic = params.get("topic") ?? "";
  return (
    <div className="fixed inset-0" style={{ background: "#0A0E1A" }}>
      <Link
        to="/demo"
        aria-label="Back"
        className="fixed left-3 top-3 z-[60] rounded-full bg-background/80 p-2 shadow-soft backdrop-blur"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
      {topic && (
        <div
          className="fixed left-14 top-3 z-[60] rounded-full px-3 py-1.5 text-[11px] font-semibold"
          style={{ background: "#111827", color: "#1D6FE8", border: "1px solid #1E2D45" }}
        >
          Topic: {topic.replace(/-/g, " ")}
        </div>
      )}
      <FeedApp />
    </div>
  );
};

export default QuizPage;
