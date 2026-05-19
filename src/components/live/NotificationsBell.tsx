import { Bell } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";

export const NotificationsBell = ({ onClick }: { onClick?: () => void }) => {
  const { unreadCount, signedIn } = useNotifications();
  if (!signedIn) return null;
  return (
    <button
      onClick={onClick}
      aria-label={`Notifications (${unreadCount} unread)`}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground"
    >
      <Bell className="h-4 w-4" />
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E84040] px-1 text-[9px] font-bold text-white">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </button>
  );
};
