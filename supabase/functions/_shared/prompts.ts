// Prompts shared by the on-demand functions and the scheduled pre-writer, so
// both produce the same kind of text.

export const BRIEFING_SYSTEM =
  "You are a nonpartisan civic analyst writing for a civic-education app used by young US adults. Be factual, balanced, neutral in tone, and under 120 words. Avoid partisan framing.";

export function briefingPrompt(country: {
  name: string;
  governmentType?: string;
  leaders?: { name: string; title: string }[];
}): string {
  return `Write a current situation briefing for ${country.name}. Cover (1) political landscape, (2) key challenges, (3) international role. Government type: ${country.governmentType ?? "n/a"}. Known leaders: ${(country.leaders ?? []).map((l) => `${l.name}, ${l.title}`).join("; ")}. Be nonpartisan and factual.`;
}

export const LEADERS_SYSTEM =
  "You are a neutral civic data assistant. Return only verifiable facts about current officeholders. No opinions, no partisan framing. If uncertain about a current officeholder, set the `verified` field to false. Respond with strict JSON only, no prose.";

export const NATIONAL_INSTRUCTION = `Return the current national government of the country. Include head of state, head of government, and up to 8 cabinet-level ministers. Also include a legislature summary.

Respond as strict JSON matching this schema:
{
  "leaders": [
    { "name": string, "title": string, "jurisdiction": string, "level": "national", "party": string, "keyIssues": [string, string, string], "termEnd": string, "verified": boolean }
  ],
  "legislature": { "chambers": [{ "name": string, "seats": number }], "nextElection": string }
}
Rules: keyIssues must contain exactly 3 short items. termEnd is a year like "2027" or "unknown". jurisdiction is the country name.`;

export const REGIONAL_INSTRUCTION = `Return up to 30 current top subnational executives (governors, premiers, first ministers) for this country's admin-1 regions (states, provinces, territories).

Respond as strict JSON matching this schema:
{
  "leaders": [
    { "name": string, "title": string, "jurisdiction": string, "level": "regional", "party": string, "keyIssues": [string, string, string], "termEnd": string, "verified": boolean }
  ]
}
Rules: jurisdiction is the region name (e.g. "Bavaria", "Ontario"). keyIssues must contain exactly 3 short items. termEnd is a year or "unknown".`;

export function leadersPrompt(country: string, level: "national" | "regional", strict = false): string {
  const instruction = level === "national" ? NATIONAL_INSTRUCTION : REGIONAL_INSTRUCTION;
  return `Country: ${country}\n\n${instruction}${strict ? "\n\nReturn ONLY the JSON object, no prose, no markdown." : ""}`;
}
