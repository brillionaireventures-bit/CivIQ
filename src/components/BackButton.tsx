import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Props {
  to?: string;
  onClick?: () => void;
  label?: string;
  className?: string;
}

/**
 * Gold "< Back" button for detail-screen headers.
 */
export const BackButton = ({ to, onClick, label = "Back", className }: Props) => {
  const navigate = useNavigate();
  const handle = () => {
    if (onClick) return onClick();
    if (to) return navigate(to);
    navigate(-1);
  };
  return (
    <button
      type="button"
      onClick={handle}
      className={
        "inline-flex items-center gap-0.5 text-sm font-semibold text-[#F0A500] hover:opacity-80 " +
        (className ?? "")
      }
    >
      <ChevronLeft className="h-4 w-4" />
      {label}
    </button>
  );
};
