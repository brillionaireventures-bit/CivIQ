import { describe, expect, it, vi } from "vitest";
import { actNames, billNumbers, decidingVotes, matchBill, type BillRow } from "../../supabase/functions/_shared/billMatch";
import { billThreadId, congressAt } from "@/lib/bills";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { findVote, quizFor, toMyReps, type BillRollCall, type VotingMember } from "@/services/articleContextService";

// Titles and statuses as LegiScan listed them on December 30, 2026.
const BILLS: BillRow[] = (
  [
    ["HB9237", "Major Richard Star Take Care of America’s Veterans Act", 4],
    ["SB6088", "Export Controls Modernization Act of 2026", 3],
    ["HB185", "Epstein Files Transparency Act II", 4],
    ["HB4405", "Epstein Files Transparency Act", 4],
    ["HB9694", "Epstein Files Transparency Act II", 1],
    ["HB11581", "To amend the Epstein Files Transparency Act with respect to enforcement", 1],
    ["HB2347", "Bipartisan American Affordability and Jobs Act of 2026", 4],
    ["SB5653", "Bipartisan American Affordability and Jobs Act", 1],
    ["SB5848", "A bill to make technical changes to the Bipartisan American Affordability and Jobs Act", 3],
    ["SB4035", "DEATH BETS Act Discouraging Exploitative Assassination, Tragedy, and Harm Betting in Event Trading Systems Act", 3],
    ["HB7942", "DEATH BETS Act Discouraging Exploitative Assassination, Tragedy, and Harm Betting in Event Trading Systems Act", 1],
    ["HB8730", "Connected Vehicle Security Act of 2026", 3],
    ["SB4429", "Connected Vehicle Security Act of 2026", 1],
    ["HB2290", "Pandemic and All-Hazards Preparedness and Response Act of 2026 Health Care Extenders and Improvement Act", 3],
    ["HB11321", "Health Care Extenders and Improvement Act Pandemic and All-Hazards Preparedness and Response Act of 2026", 1],
    ["HB9137", "Protect College Sports Act", 1],
    ["HB11170", "Protect College Sports Act of 2026 HBCU Sports Media and Connectivity Act", 1],
    ["HB131", "Finish the Arkansas Valley Conduit Act", 5],
    ["SB296", "Finish the Arkansas Valley Conduit Act", 3],
    ["HB7296", "SAVE America Act Safeguard American Voter Eligibility Act", 1],
    ["SB1383", "SAVE America Act Safeguard American Voter Eligibility Act", 2],
    ["HB6731", "Restore Trust in Government Act", 1],
    ["HB29", "Laken Riley Act", 2],
    ["SB5", "Laken Riley Act", 4],
    ["HB3838", "National Defense Authorization Act for Fiscal Year 2026", 4],
    ["SB900", "Endangered Species Act Amendments Act of 2025", 3],
  ] as [string, string, number][]
).map(([n, t, s], i) => [n, t, s, i + 1]);

const match = (text: string, at = "2026-12-21T12:00:00Z") => matchBill(text, at, BILLS)?.row[0] ?? null;

describe("matching a story to a bill", () => {
  it.each([
    ["Trump signs major veteran benefits bill into law. The Major Richard Star Take Care of America’s Veterans Act, a bill that received bipartisan support, passed.", "HB9237"],
    ["“I am not going to sign the Export Controls Modernization Act of 2026 because it is not necessary,” he said.", "SB6088"],
    ["Read: Trump Epstein Files Transparency Act II veto statement. President Trump late Wednesday vetoed the Epstein Files Transparency Act II, setting up a clash", "HB185"],
    ["convicted sex offender Jeffrey Epstein. The Epstein Files Transparency Act II passed the House 419-4", "HB185"],
    ["President Donald Trump (R) signed the Bipartisan American Affordability and Jobs Act of 2026 (BAAJA) on Dec. 3.", "HB2347"],
    ["The House passed the Death Bets Act by a voice vote on Monday", "SB4035"],
    ["The House greenlighted the Connected Vehicle Security Act (CVSA) via a 405-7 vote", "HB8730"],
    ["a White House spokesperson said Tuesday. The Health Care Extenders and Improvement Act is a grab bag", "HB2290"],
  ])("matches: %s", (text, bill) => expect(match(text)).toBe(bill));

  it.each([
    ["no version with this name passed", "They passed the House-amended Protect College Sports Act and extended the Foreign..."],
    ["the name fits the 2025 law and the new bill", "Congress overrode President Trump&apos;s veto of the Epstein Files Transparency Act, after"],
    ["two bills with the name passed", "The House approved the Finish the Arkansas Valley Conduit Act, which was already passed"],
    ["several versions, none through both chambers", "eleventh-hour legislative business: the SAVE America Act. The legislation"],
    ["the only listing is an introduced House bill", "Kelly and Ossoff’s Restore Trust in Government Act would prohibit members of Congress"],
    ["two bills named", "The Epstein Files Transparency Act II — was modeled after the Laken Riley Act, a piece of legislation"],
    ["a name used every year", "The Senate sank the National Defense Authorization Act on Sunday"],
    ["an older law that a bill amends", "Officials cited the Endangered Species Act in the ruling"],
    ["state bills", "North Carolina Gov. Josh Stein vetoes HB 958 and signs SB 418"],
    ["topic only", "Senate passes landmark college sports bill, sending it to Trump"],
  ])("shows nothing when %s", (_, text) => expect(match(text)).toBeNull());

  it("takes a federal bill number that exists", () => {
    expect(match("The House passed H.R. 185 on Thursday, sending it to President Trump")).toBe("HB185");
    expect(match("Congress takes up S. 6088 today")).toBe("SB6088");
    expect(match("Congress takes up H.R. 99999 today")).toBeNull();
    expect(match("The House passed H.R. 185 and H.R. 2347 for President Trump")).toBeNull();
    expect(match("The federal Laken Riley Act, H.R. 185, passed")).toBeNull();
  });

  it("needs a name too in the first 60 days of a new Congress", () => {
    expect(match("Congress takes up S. 6088 today", "2027-01-20T00:00:00Z")).toBeNull();
    expect(match("Congress takes up S. 6088, the Export Controls Modernization Act", "2027-01-20T00:00:00Z")).toBe("SB6088");
  });

  it("reads names and numbers", () => {
    expect(actNames("Kelly and Ossoff’s Restore Trust in Government Act")).toEqual(["Restore Trust in Government Act"]);
    expect(actNames("SCOTUS upheld the SCOPE Act")).toEqual([]);
    expect(billNumbers("H.J.Res. 12, H. Res. 7, U.S. 50 and the U.S. 250th")).toEqual(["HJR12", "HR7"]);
  });
});

describe("votes", () => {
  const v = (id: number, chamber: string, date: string, desc: string) => ({ roll_call_id: id, chamber, date, desc });
  it("keeps the latest deciding vote near the story, one per chamber", () => {
    const votes = [
      v(1, "H", "2025-05-01", "On Motion to Suspend the Rules and Pass RC# 9"),
      v(2, "H", "2026-12-16", "On Motion to Recommit RC# 400"),
      v(3, "H", "2026-12-17", "Passage, Objections of the President To The Contrary Notwithstanding RC# 401"),
      v(4, "S", "2026-12-17", "On the Cloture Motion RC# 700"),
      v(5, "S", "2026-12-10", "On Passage of the Bill RC# 690"),
    ];
    expect(decidingVotes(votes, "2026-12-18T00:00:00Z").map((x) => x.roll_call_id)).toEqual([3, 5]);
    expect(decidingVotes(votes.slice(0, 1), "2026-12-18T00:00:00Z")).toEqual([]);
  });

  const m = (name: string, last: string, party: string, state: string, district: number, vote: string): VotingMember => ({
    name, last, party, state, district, bioguide: null, vote,
  });
  const house: BillRollCall = {
    chamber: "House", date: "2026-12-17", question: "On Passage", yea: 2, nay: 1, passed: true,
    members: [m("Nikema Williams", "Williams", "D", "GA", 5, "Yea"), m("Nydia Velázquez", "Velázquez", "D", "NY", 7, "Nay"), m("Pat Doe", "Doe", "R", "GA", 9, "Yea")],
  };
  const rep = { name: "Nikema Williams", chamber: "House" as const, state: "GA", district: 5, bioguide: "W000788" };

  it("finds only the reader's own member", () => {
    expect(findVote(rep, house)?.vote).toBe("Yea");
    expect(findVote({ ...rep, name: "Someone New" }, house)).toBeNull();
    expect(findVote({ ...rep, district: 9 }, house)).toBeNull();
    expect(findVote({ ...rep, name: "Nydia M. Velazquez", state: "NY", district: 7 }, house)?.vote).toBe("Nay");
    expect(findVote({ ...rep, chamber: "Senate" }, house)).toBeNull();
  });

  it("leaves the House member out when the ZIP covers several districts", () => {
    const federal = [
      { office: { name: "", divisionId: "ocd-division/country:us/state:ga", officialIndices: [0] }, official: { name: "Sen A" } },
      { office: { name: "", divisionId: "ocd-division/country:us/state:ga/cd:5", officialIndices: [1] }, official: { name: "Rep B" } },
    ];
    const reps = { federal, state: [], local: [] };
    expect(toMyReps({ reps }).reps.map((r) => r.chamber)).toEqual(["Senate", "House"]);
    expect(toMyReps({ reps, splitZip: { districts: [4, 5] } }).reps.map((r) => r.chamber)).toEqual(["Senate"]);
  });

  it("makes quiz questions from the roll call's own numbers", () => {
    const [count, party] = quizFor([{ ...house, yea: 2, nay: 100 }]);
    expect(count.options[count.answer]).toBe("2");
    expect(party.options[party.answer]).toBe("The same number from each");
    expect(quizFor([{ ...house, yea: 300, nay: 100 }])).toHaveLength(1); // the member list is incomplete
    expect(quizFor([])).toEqual([]);
  });
});

it("changes Congress at noon Eastern on January 3", () => {
  expect(congressAt("2026-12-30T00:00:00Z")).toBe(119);
  expect(congressAt("2027-01-03T16:59:00Z")).toBe(119);
  expect(congressAt("2027-01-03T17:00:00Z")).toBe(120);
  expect(congressAt("2028-06-01T00:00:00Z")).toBe(120);
  expect(billThreadId("SB4035", 119, "legiscan")).toBe("S4035");
  expect(billThreadId("H.R. 185", 119)).toBe("HR185");
  expect(billThreadId("H.R. 185", 120)).toBe("120-HR185");
});
