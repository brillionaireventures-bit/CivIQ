export { congressAt } from "../../supabase/functions/_shared/congress";

// LegiScan's prefixes, as Congress.gov writes them.
const FROM_LEGISCAN: Record<string, string> = {
  HB: "HR", SB: "S", HR: "HRES", SR: "SRES", HJR: "HJRES", SJR: "SJRES", HCR: "HCONRES", SCR: "SCONRES",
};

/**
 * The id a bill's saved reactions and comments are kept under, the same everywhere
 * in the app: "S4035". Bill numbers start again with each Congress, so from the
 * 120th on, the Congress is part of the id: "120-S4035".
 */
export function billThreadId(
  number: string,
  congress?: number | null,
  source: "congress.gov" | "legiscan" = "congress.gov",
): string {
  let id = number.replace(/[^a-z0-9]/gi, "").toUpperCase();
  if (source === "legiscan") id = id.replace(/^[A-Z]+/, (p) => FROM_LEGISCAN[p] ?? p);
  return congress && congress > 119 ? `${congress}-${id}` : id;
}
