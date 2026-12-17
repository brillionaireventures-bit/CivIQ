// Biographies and committee assignments for members of Congress.
//
// Congress.gov's API has no biography text and no longer serves committee
// assignments, so we use two free, keyless public sources instead:
//   - the @unitedstates congress-legislators dataset (Wikipedia page names,
//     current committee rosters), served from GitHub Pages with open CORS
//   - Wikipedia's page-summary API for the biography text itself
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";

const DATASET = "https://unitedstates.github.io/congress-legislators";
const WIKI_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary/";

export interface MemberBio {
  text: string;
  sourceUrl: string | null;
  source: "Wikipedia";
}

export interface CommitteeAssignment {
  name: string;
  role: "Chair" | "Ranking Member" | "Member";
  subcommittee: boolean;
}

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return (await r.json()) as T;
}

// The big dataset files are fetched at most once per page load, and only when
// a member isn't already in the per-member cache.
let wikiIndex: Promise<Map<string, string>> | null = null;
function loadWikiIndex(): Promise<Map<string, string>> {
  if (!wikiIndex) {
    wikiIndex = getJson<Array<{ id?: { bioguide?: string; wikipedia?: string } }>>(
      `${DATASET}/legislators-current.json`,
    )
      .then((rows) => {
        const m = new Map<string, string>();
        for (const r of rows) {
          if (r.id?.bioguide && r.id.wikipedia) m.set(r.id.bioguide.toUpperCase(), r.id.wikipedia);
        }
        return m;
      })
      .catch((e) => {
        wikiIndex = null; // allow a retry on the next profile
        throw e;
      });
  }
  return wikiIndex;
}

/** Wikipedia summary for a sitting member of Congress, or null if none is found. */
export async function getMemberBio(bioguideId: string): Promise<MemberBio | null> {
  const id = bioguideId.toUpperCase();
  try {
    return await smartFetch<MemberBio>(
      `bio:wiki:v1:${id}`,
      async () => {
        const title = (await loadWikiIndex()).get(id);
        if (!title) throw new Error("no wikipedia page");
        const s = await getJson<{ extract?: string; content_urls?: { desktop?: { page?: string } } }>(
          WIKI_SUMMARY + encodeURIComponent(title.replace(/ /g, "_")),
        );
        const text = (s.extract ?? "").trim();
        // Throwing keeps an empty result out of the caches, so it is retried later.
        if (!text) throw new Error("empty wikipedia summary");
        return { text, sourceUrl: s.content_urls?.desktop?.page ?? null, source: "Wikipedia" };
      },
      TTL.LEGISLATOR_BIO,
    );
  } catch (e) {
    console.warn("getMemberBio failed", id, e);
    return null;
  }
}

interface CommitteeRow {
  thomas_id: string;
  name: string;
  subcommittees?: Array<{ thomas_id: string; name: string }>;
}
interface MembershipRow {
  bioguide?: string;
  title?: string;
}

let committeeIndex: Promise<Map<string, CommitteeAssignment[]>> | null = null;
function loadCommitteeIndex(): Promise<Map<string, CommitteeAssignment[]>> {
  if (!committeeIndex) {
    committeeIndex = Promise.all([
      getJson<CommitteeRow[]>(`${DATASET}/committees-current.json`),
      getJson<Record<string, MembershipRow[]>>(`${DATASET}/committee-membership-current.json`),
    ])
      .then(([committees, membership]) => {
        const names = new Map<string, { name: string; sub: boolean }>();
        for (const c of committees) {
          names.set(c.thomas_id, { name: c.name, sub: false });
          for (const s of c.subcommittees ?? []) {
            names.set(`${c.thomas_id}${s.thomas_id}`, { name: `${c.name}: ${s.name}`, sub: true });
          }
        }
        const byMember = new Map<string, CommitteeAssignment[]>();
        for (const [code, members] of Object.entries(membership)) {
          const info = names.get(code);
          if (!info) continue;
          for (const m of members) {
            if (!m.bioguide) continue;
            const t = m.title ?? "";
            const role: CommitteeAssignment["role"] = /chair/i.test(t) && !/vice/i.test(t)
              ? "Chair"
              : /ranking/i.test(t)
                ? "Ranking Member"
                : "Member";
            const key = m.bioguide.toUpperCase();
            const list = byMember.get(key) ?? [];
            list.push({ name: info.name, role, subcommittee: info.sub });
            byMember.set(key, list);
          }
        }
        // Full committees first, then leadership roles first within each group.
        const rank = { Chair: 0, "Ranking Member": 1, Member: 2 } as const;
        for (const list of byMember.values()) {
          list.sort((a, b) => Number(a.subcommittee) - Number(b.subcommittee) || rank[a.role] - rank[b.role]);
        }
        return byMember;
      })
      .catch((e) => {
        committeeIndex = null;
        throw e;
      });
  }
  return committeeIndex;
}

/** Current committee and subcommittee assignments for a member of Congress. */
export async function getMemberCommittees(bioguideId: string): Promise<CommitteeAssignment[]> {
  const id = bioguideId.toUpperCase();
  try {
    return await smartFetch<CommitteeAssignment[]>(
      `committees:v1:${id}`,
      async () => (await loadCommitteeIndex()).get(id) ?? [],
      TTL.LEGISLATOR_BIO,
    );
  } catch (e) {
    console.warn("getMemberCommittees failed", id, e);
    return [];
  }
}
