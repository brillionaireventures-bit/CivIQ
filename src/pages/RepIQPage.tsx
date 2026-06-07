import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";
import { getMember } from "@/services/congressService";

/**
 * Standalone, shareable RepIQ page — /repiq/:bioguideId.
 * Reuses the RepIQModal UI rendered as a full-page overlay.
 * Closing it navigates back (or to /politicians if no history).
 */
const RepIQPage = () => {
  const { bioguideId } = useParams<{ bioguideId: string }>();
  const navigate = useNavigate();
  const [rep, setRep] = useState<RepIQRep | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bioguideId) return;
    let cancelled = false;
    setLoading(true);
    getMember(bioguideId).then((m) => {
      if (cancelled) return;
      setRep({
        bioguideId,
        name: m?.name ?? "Representative",
        party: m?.party ?? null,
        state: m?.state ?? null,
        district: m?.district ?? null,
        chamber: (m?.chamber as "House" | "Senate") ?? null,
        photo: m?.photo ?? null,
      });
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [bioguideId]);

  const handleClose = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/politicians");
  };

  if (loading || !rep) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <RepIQModal open rep={rep} onClose={handleClose} />
    </div>
  );
};

export default RepIQPage;
