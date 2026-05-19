import { useDemo } from "../DemoContext";
import { NotificationsBell } from "@/components/live/NotificationsBell";

/** Persistent top-right avatar — opens the right-side profile panel. */
export const TopAvatar = () => {
  const { setProfileOpen, profileOpen, composeOpen } = useDemo();
  if (profileOpen || composeOpen) return null;
  return (
    <div className="absolute right-3 top-3 z-30 flex items-center gap-2">
      <NotificationsBell onClick={() => setProfileOpen(true)} />
      <button
        onClick={() => setProfileOpen(true)}
        aria-label="Open profile"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-display text-xs font-bold text-accent-foreground shadow-md ring-2 ring-background"
      >
        CC
      </button>
    </div>
  );
};
