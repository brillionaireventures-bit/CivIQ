import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const token = getSecret("MAPBOX_TOKEN");
    if (!token) {
      return new Response(JSON.stringify({ error: "MAPBOX_TOKEN not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const lon = Number(url.searchParams.get("lon"));
    const lat = Number(url.searchParams.get("lat"));
    const zoom = Number(url.searchParams.get("zoom") ?? "12");
    let width = Number(url.searchParams.get("width") ?? "600");
    let height = Number(url.searchParams.get("height") ?? "400");
    const style = url.searchParams.get("style") ?? "light-v11";
    const marker = url.searchParams.get("marker"); // e.g. "pin-s+ff0000"
    const retina = url.searchParams.get("retina") !== "0";

    if (!Number.isFinite(lon) || lon < -180 || lon > 180 ||
        !Number.isFinite(lat) || lat < -90 || lat > 90 ||
        !Number.isFinite(zoom) || zoom < 0 || zoom > 22) {
      return new Response(JSON.stringify({ error: "Invalid lon/lat/zoom" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    width = Math.max(1, Math.min(1280, Math.floor(width)));
    height = Math.max(1, Math.min(1280, Math.floor(height)));
    if (!/^[a-z0-9-]+$/i.test(style)) {
      return new Response(JSON.stringify({ error: "Invalid style" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const overlay = marker && /^[a-z0-9+_-]+$/i.test(marker)
      ? `${marker}(${lon},${lat})/`
      : "";
    const suffix = retina ? "@2x" : "";
    const target = `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${overlay}${lon},${lat},${zoom},0/${width}x${height}${suffix}?access_token=${token}`;

    const r = await fetch(target);
    if (!r.ok) {
      const text = await r.text();
      return new Response(JSON.stringify({ error: "Mapbox error", status: r.status, body: text.slice(0, 500) }), {
        status: r.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const buf = await r.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": r.headers.get("Content-Type") ?? "image/png",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (e) {
    console.error("mapbox-static error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
