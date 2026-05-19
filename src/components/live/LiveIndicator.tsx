interface Props {
  status: "connecting" | "connected" | "reconnecting" | "polling";
}

/** LIVE (red, pulsing) when websocket connected; UPDATING (gray) when polling. */
export const LiveIndicator = ({ status }: Props) => {
  const connected = status === "connected";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`h-1.5 w-1.5 rounded-full ${connected ? "animate-pulse" : ""}`}
        style={{ backgroundColor: connected ? "#E84040" : "#9CA3AF" }}
      />
      <span
        className="text-[9px] font-bold uppercase tracking-widest"
        style={{ color: connected ? "#E84040" : "#9CA3AF" }}
      >
        {connected ? "Live" : "Updating"}
      </span>
    </span>
  );
};
