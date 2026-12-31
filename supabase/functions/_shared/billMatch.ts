// Ties a news story to one federal bill, or to none. It never guesses: anything
// short of a certain match returns null and the app shows no bill.
//
// A story matches by bill number, or by the bill's full name. LegiScan lists only
// some of a bill's names, so one listing under a name doesn't prove that it is the
// right bill. A name therefore only counts when
//   - exactly one bill with that name has passed a chamber, and
//   - if other bills share the name, that one has passed both chambers.
//
// No runtime-specific imports, so the app's unit tests can load this file too.
import { congressAt, congressStart } from "./congress.ts";

/** [LegiScan number, title, status, LegiScan id] */
export type BillRow = [number: string, title: string, status: number, id: number];

export interface BillMatch {
  row: BillRow;
  /** The name the story uses, or null if it only gives the number. */
  name: string | null;
}

// LegiScan status codes.
const PASSED_ONE = 2;
const PASSED_BOTH = 3;

const NEW_CONGRESS_MS = 60 * 24 * 60 * 60 * 1000;

const norm = (s: string) =>
  s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();

// ─── Numbers ───────────────────────────────────────────────────────────────

// Longest first. "HB 958" and "SB 418" are how states number bills, so they never count.
const NUMBER = /(?<![\w.])(H\. ?J\. ?Res\.|S\. ?J\. ?Res\.|H\. ?Con\. ?Res\.|S\. ?Con\. ?Res\.|H\. ?Res\.|S\. ?Res\.|H\. ?R\.|HR|S\.) ?(\d{1,5})(?![\d,]*\d|[-.]\d)/g;
const LEGISCAN_PREFIX: Record<string, string> = {
  hr: "HB", s: "SB", hres: "HR", sres: "SR", hjres: "HJR", sjres: "SJR", hconres: "HCR", sconres: "SCR",
};
const LABEL: Record<string, string> = {
  HB: "H.R.", SB: "S.", HR: "H.Res.", SR: "S.Res.", HJR: "H.J.Res.", SJR: "S.J.Res.", HCR: "H.Con.Res.", SCR: "S.Con.Res.",
};
const FEDERAL = /\b(Congress|Capitol Hill|U\.S\. (House|Senate)|federal|President|White House)\b/;

export function billNumbers(text: string): string[] {
  const found = [...text.matchAll(NUMBER)].map(
    (m) => LEGISCAN_PREFIX[m[1].toLowerCase().replace(/[^a-z]/g, "")] + Number(m[2]),
  );
  return [...new Set(found)];
}

/** LegiScan "HB185" as people write it: "H.R. 185". */
export function billLabel(legiScanNumber: string): string {
  const m = /^([A-Z]+)(\d+)$/.exec(legiScanNumber);
  return m && LABEL[m[1]] ? `${LABEL[m[1]]} ${m[2]}` : legiScanNumber;
}

// ─── Names ─────────────────────────────────────────────────────────────────

const WORD = "[A-Z][\\w'’&-]*";
const NAME = new RegExp(
  `${WORD}(?: (?:${WORD}|and|or|of|the|for|to|in|on|a|an|with|by|from|our|&))*? Act(?![\\w'’-])(?: of \\d{4})?(?: (?:II|III|IV|V)\\b)?`,
  "g",
);
const YEAR = / of \d{4}(?= |$)/;

// Laws that Congress renews or amends all the time. Many bills carry their names,
// so for these only a bill number is good enough.
const RECURRING =
  /\b(authorization act|appropriations act|reauthorization act|foreign intelligence surveillance act|voting rights act|affordable care act|war powers act)\b/;

/** The names of acts in a story, without lead-ins such as "The", "House-passed" or "Trump's". */
export function actNames(text: string): string[] {
  const names = new Map<string, string>();
  // A name never runs across sentences or quotation marks.
  for (const part of text.replace(/&apos;|&#39;/g, "'").split(/[.?!;:,"“”()]+(?:\s|$)|["“”()]/)) {
    for (const m of part.matchAll(NAME)) {
      let name = m[0];
      for (let before = ""; before !== name; ) {
        before = name;
        name = name
          .replace(/^(?:The|A|An|New|[\w'’]+-(?:passed|amended|backed|approved)) /, "")
          // "Kelly and Ossoff's X Act", but not "Take Care of America's Veterans Act".
          .replace(/^[A-Z][\w-]*(?: and [A-Z][\w-]*)?(?:'s|’s) (?=[A-Z])/, "");
      }
      // Two words, such as "SCOPE Act", are too short to be sure of.
      if (name.replace(YEAR, "").split(" ").length < 3) continue;
      names.set(norm(name).replace(YEAR, ""), name);
    }
  }
  // Headlines run words together: "Trump Epstein Files Transparency Act II veto".
  const keys = [...names.keys()];
  return keys.filter((k) => !keys.some((o) => o !== k && k.endsWith(` ${o}`))).map((k) => names.get(k)!);
}

// After a full name, these make it a different act: "Clean Air Act Amendments Act".
const DERIVED =
  /^(amendments?|reform|modernization|improvements?|reauthorization|extensions?|enhancements?|technical|implementation|enforcement|clarification|repeal|for|to|with|and|compliance|accountability|transparency)\b/;

/** Does the bill go by this name? LegiScan titles can hold several names, one after another. */
export function hasName(title: string, name: string): boolean {
  const t = norm(title);
  const n = norm(name).replace(YEAR, "");
  for (let at = t.indexOf(n); at >= 0; at = t.indexOf(n, at + 1)) {
    const before = t.slice(0, at);
    const after = t.slice(at + n.length);
    if (before && !/ act( of \d{4})?( ii| iii| iv| v)? $/.test(before)) continue;
    if (after && !after.startsWith(" ")) continue;
    const rest = after.replace(/^ of \d{4}(?= |$)/, "").trim();
    // "… Act II" counts as sharing the name "… Act", which makes the plain name unclear.
    if (!rest || /^(ii|iii|iv|v)\b/.test(rest)) return true;
    if (/ act( of \d{4})?$/.test(rest) && !DERIVED.test(rest)) return true;
  }
  return false;
}

// ─── The rule ──────────────────────────────────────────────────────────────

/** Can this story match at all? Lets the caller skip loading the bill list. */
export const mayNameBill = (text: string): boolean => billNumbers(text).length > 0 || actNames(text).length > 0;

function byName(name: string, bills: BillRow[]): BillRow | null {
  if (RECURRING.test(norm(name))) return null;
  const same = bills.filter((b) => hasName(b[1], name));
  const passed = same.filter((b) => b[2] >= PASSED_ONE);
  if (passed.length !== 1) return null;
  return same.length === 1 || passed[0][2] >= PASSED_BOTH ? passed[0] : null;
}

/** `bills` must be the bills of the Congress that sat when the story was published. */
export function matchBill(text: string, publishedAt: string, bills: BillRow[]): BillMatch | null {
  const numbers = billNumbers(text);
  const names = actNames(text);
  // A story that mentions two bills isn't clearly about either.
  if (numbers.length > 1 || names.length > 1) return null;
  const named = names.length ? byName(names[0], bills) : null;

  if (!numbers.length) return named ? { row: named, name: names[0] } : null;

  const row = FEDERAL.test(text) ? bills.find((b) => b[0] === numbers[0]) : undefined;
  if (!row) return null;
  if (names.length) return hasName(row[1], names[0]) ? { row, name: names[0] } : null;
  // Just after a new Congress starts, a bare number may still mean last Congress's bill.
  const published = Date.parse(publishedAt);
  if (published - congressStart(congressAt(published)) < NEW_CONGRESS_MS) return null;
  return { row, name: null };
}

// ─── Roll calls ────────────────────────────────────────────────────────────

const DECIDES = /\b(on passage|passage of|suspend the rules and (pass|agree|concur)|concur in|agree(ing)? to the (senate|house) amendment|conference report|passage, objections|overrid(e|ing)|veto)\b/i;
const PROCEDURAL = /\b(recommit|table|cloture|previous question|proceed|reconsider|motion to (discharge|instruct)|waive)\b/i;
const VOTE_WINDOW_MS = 45 * 24 * 60 * 60 * 1000;

export interface VoteRef {
  roll_call_id: number;
  date: string;
  desc: string;
  chamber: string;
}

/**
 * The latest vote in each chamber that passed or defeated the bill, near the story's
 * date. Congress often swaps a bill's whole text for something else, so an older
 * vote may have been about another subject.
 */
export function decidingVotes<T extends VoteRef>(votes: T[], publishedAt: string): T[] {
  const published = Date.parse(publishedAt);
  return ["H", "S"].flatMap((chamber) => {
    const near = votes
      .filter(
        (v) =>
          v.chamber === chamber &&
          DECIDES.test(v.desc) &&
          !PROCEDURAL.test(v.desc) &&
          Math.abs(Date.parse(v.date) - published) <= VOTE_WINDOW_MS,
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.roll_call_id - a.roll_call_id);
    return near.slice(0, 1);
  });
}
