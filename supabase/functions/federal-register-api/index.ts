// Federal Register API proxy. No API key required.
// Whitelisted ops: executive-orders, recent-rules, search

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const BASE = "https://www.federalregister.gov/api/v1";

function buildUrl(op: string, query: string | null): string | null {
  switch (op) {
    case "executive-orders":
      return `${BASE}/documents.json?conditions[type][]=PRESDOCU&conditions[presidential_document_type][]=executive_order&per_page=20&order=newest`;
    case "recent-rules":
      return `${BASE}/documents.json?conditions[type][]=RULE&per_page=20&order=newest`;
    case "search": {
      if (!query) return null;
      const q = encodeURIComponent(query);
      return `${BASE}/documents.json?conditions[term]=${q}&per_page=20`;
    }
    default:
      return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const op = url.searchParams.get("op") ?? "";
    const query = url.searchParams.get("query");

    const target = buildUrl(op, query);
    if (!target) {
      return new Response(
        JSON.stringify({ error: "Invalid or missing 'op'. Use: executive-orders, recent-rules, search" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const upstream = await fetch(target, { headers: { Accept: "application/json" } });
    const body = await upstream.text();

    return new Response(body, {
      status: upstream.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("federal-register-api error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
