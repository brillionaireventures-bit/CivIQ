// CivIQ Feed — data layer
// Sample users, posts, quizzes, and political-outlook profiles for the demo.

export type Tier = "Newcomer" | "Engaged Citizen" | "Civic Scholar" | "Democracy Fellow" | "CivIQ Elite";

export interface PoliticalOutlook {
  values: "Progressive" | "Center-Left" | "Moderate" | "Center-Right" | "Conservative" | "Libertarian";
  topIssues: [IssueTopic, IssueTopic]; // top 2 issue stances
  identityTags: string[];
  /** All 8 stances for full detail in profile screen */
  stances: Record<IssueTopic, "left" | "center" | "right">;
}

export type IssueTopic =
  | "Healthcare"
  | "Climate"
  | "Economy"
  | "Education"
  | "Immigration"
  | "Criminal Justice"
  | "Foreign Policy"
  | "Gun Policy";

export const ALL_ISSUES: IssueTopic[] = [
  "Healthcare",
  "Climate",
  "Economy",
  "Education",
  "Immigration",
  "Criminal Justice",
  "Foreign Policy",
  "Gun Policy",
];

export const ALL_VALUES: PoliticalOutlook["values"][] = [
  "Progressive",
  "Center-Left",
  "Moderate",
  "Center-Right",
  "Conservative",
  "Libertarian",
];

export const ALL_IDENTITY_TAGS = [
  "Student",
  "Veteran",
  "Parent",
  "Educator",
  "Healthcare Worker",
  "Small Business Owner",
  "First-Generation Voter",
  "Faith-Based",
  "Union Member",
  "Rural",
  "Urban",
  "Suburban",
];

export interface User {
  id: string;
  handle: string;
  displayName: string;
  avatar: string; // emoji avatar to keep it lightweight
  avatarBg: string; // hsl color
  civicIndex: number;
  outlook: PoliticalOutlook;
  bio: string;
  completedQuizIds: string[]; // quizzes they've passed
  perfectQuizIds: string[];
}

export interface VoteContext {
  /** A real congressional vote attached to a post */
  billNumber: string;
  billTitle: string;
  /** how the user's rep voted */
  repName: string;
  repPosition: "Yea" | "Nay" | "Present";
  /** final outcome */
  result: "Passed" | "Failed" | "Pending";
  date: string; // ISO
}

export interface Post {
  id: string;
  authorId: string;
  text: string;
  postedAt: string; // ISO
  voteContext?: VoteContext;
  agrees: number;
  disagrees: number;
  flagCount: number; // posts with 3+ get a warning label
  replies: Reply[];
}

export interface Reply {
  id: string;
  authorId: string;
  text: string;
  postedAt: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answerIndex: number;
  explain: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  emoji: string;
  questions: QuizQuestion[];
}

/* ---------------- TIER LOGIC ---------------- */
export const tierForScore = (score: number): Tier => {
  if (score >= 1000) return "CivIQ Elite";
  if (score >= 600) return "Democracy Fellow";
  if (score >= 300) return "Civic Scholar";
  if (score >= 100) return "Engaged Citizen";
  return "Newcomer";
};

/** Return tier display config. Uses the brand navy/blue/gold palette + greens/purples for tiers. */
export const tierConfig = (tier: Tier) => {
  switch (tier) {
    case "CivIQ Elite":
      return { label: "CivIQ Elite", color: "hsl(43 96% 56%)", textOn: "hsl(222 47% 11%)", glow: true };
    case "Democracy Fellow":
      return { label: "Democracy Fellow", color: "hsl(270 60% 60%)", textOn: "hsl(0 0% 100%)", glow: false };
    case "Civic Scholar":
      return { label: "Civic Scholar", color: "hsl(152 60% 42%)", textOn: "hsl(0 0% 100%)", glow: false };
    case "Engaged Citizen":
      return { label: "Engaged Citizen", color: "hsl(213 78% 52%)", textOn: "hsl(0 0% 100%)", glow: false };
    default:
      return { label: "Newcomer", color: "hsl(222 15% 45%)", textOn: "hsl(0 0% 100%)", glow: false };
  }
};

export const tierRank = (tier: Tier): number =>
  ({ "Newcomer": 0, "Engaged Citizen": 1, "Civic Scholar": 2, "Democracy Fellow": 3, "CivIQ Elite": 4 }[tier]);

/* ---------------- QUIZZES ---------------- */
export const quizzes: Quiz[] = [
  {
    id: "q-bill",
    title: "How a Bill Becomes Law",
    description: "From draft to signed legislation.",
    emoji: "📜",
    questions: [
      { q: "Who can introduce a bill in Congress?", options: ["Any U.S. citizen", "Only the President", "A Senator or Representative", "The Supreme Court"], answerIndex: 2, explain: "Only members of Congress can formally introduce legislation." },
      { q: "What majority is needed to override a presidential veto?", options: ["Simple majority", "Two-thirds in both chambers", "Three-fourths in the Senate", "Unanimous"], answerIndex: 1, explain: "A two-thirds supermajority in both chambers is required." },
      { q: "Where do most bills 'die'?", options: ["The President's desk", "The Supreme Court", "Committee", "The Senate floor"], answerIndex: 2, explain: "Most bills never make it out of committee." },
      { q: "What is a conference committee?", options: ["A press briefing", "A group that reconciles House & Senate versions of a bill", "A committee that introduces bills", "A judicial review board"], answerIndex: 1, explain: "Conference committees reconcile differing House and Senate versions." },
      { q: "Who signs a bill into law?", options: ["The Speaker of the House", "The Chief Justice", "The President", "The Senate Majority Leader"], answerIndex: 2, explain: "The President signs bills into law (or vetoes them)." },
      { q: "How long does the President have to sign or veto a bill?", options: ["24 hours", "10 days", "30 days", "90 days"], answerIndex: 1, explain: "The President has 10 days (excluding Sundays) to act." },
      { q: "What is a 'pocket veto'?", options: ["Veto with explanation", "When the President takes no action and Congress adjourns", "An override veto", "Veto by Senate"], answerIndex: 1, explain: "A pocket veto happens when the President doesn't sign and Congress adjourns within 10 days." },
      { q: "What is the 'first reading' of a bill?", options: ["When it's signed", "When it's introduced and given a number", "Final committee vote", "Senate floor debate"], answerIndex: 1, explain: "The first reading is when the bill is officially introduced." },
      { q: "Which chamber must originate revenue bills?", options: ["Senate", "House", "Either", "Supreme Court"], answerIndex: 1, explain: "Per the Constitution, all revenue bills must originate in the House." },
      { q: "After a bill becomes law, what happens to it?", options: ["It expires after 1 year", "It's added to the U.S. Code", "It must be reapproved each Congress", "It goes to the Supreme Court"], answerIndex: 1, explain: "New laws are codified into the U.S. Code." },
    ],
  },
  {
    id: "q-electoral",
    title: "The Electoral College",
    description: "How the U.S. actually elects a President.",
    emoji: "🏛️",
    questions: [
      { q: "How many electoral votes are needed to win the presidency?", options: ["218", "270", "435", "538"], answerIndex: 1, explain: "270 of 538 total electoral votes." },
      { q: "How are electors per state determined?", options: ["Population only", "House seats + 2 Senators", "Land area", "Voter turnout"], answerIndex: 1, explain: "Each state gets electors equal to its House delegation plus its 2 Senators." },
      { q: "How many states use 'winner-take-all' for electors?", options: ["All 50", "48", "30", "10"], answerIndex: 1, explain: "48 states are winner-take-all. Maine and Nebraska split by congressional district." },
      { q: "When do electors actually cast their votes?", options: ["Election Day", "December after the election", "January 6", "Inauguration Day"], answerIndex: 1, explain: "Electors meet in their state capitals in mid-December." },
      { q: "What happens if no candidate reaches 270?", options: ["Re-vote", "Senate decides", "House picks the President", "Supreme Court chooses"], answerIndex: 2, explain: "The House chooses, with each state delegation getting one vote." },
      { q: "How many electoral votes does Washington, D.C. have?", options: ["0", "3", "5", "10"], answerIndex: 1, explain: "DC has 3 electoral votes (per the 23rd Amendment)." },
      { q: "Which state has the most electoral votes?", options: ["Texas", "Florida", "California", "New York"], answerIndex: 2, explain: "California has 54 electoral votes." },
      { q: "Has a candidate ever won the popular vote but lost the presidency?", options: ["Never", "Yes, multiple times", "Only once", "Only in 2000"], answerIndex: 1, explain: "It has happened five times in U.S. history." },
      { q: "What is a 'faithless elector'?", options: ["An elector who skips the vote", "An elector who votes against their pledge", "An elector who is removed", "An elector under 18"], answerIndex: 1, explain: "A faithless elector breaks their pledge to vote for their party's candidate." },
      { q: "When is the President officially inaugurated?", options: ["December 25", "January 6", "January 20", "February 1"], answerIndex: 2, explain: "Inauguration Day is January 20 (per the 20th Amendment)." },
    ],
  },
  {
    id: "q-bor",
    title: "The Bill of Rights",
    description: "The first 10 amendments.",
    emoji: "⚖️",
    questions: [
      { q: "Which amendment protects free speech?", options: ["First", "Second", "Fifth", "Tenth"], answerIndex: 0, explain: "The First Amendment covers speech, religion, press, assembly, and petition." },
      { q: "What does the Fifth Amendment protect against?", options: ["Cruel punishment", "Self-incrimination", "Quartering soldiers", "Search and seizure"], answerIndex: 1, explain: "Among other things, it protects against being forced to testify against yourself." },
      { q: "Which amendment protects against unreasonable searches?", options: ["Third", "Fourth", "Sixth", "Eighth"], answerIndex: 1, explain: "The Fourth Amendment requires warrants based on probable cause." },
      { q: "The right to a jury trial in criminal cases is which amendment?", options: ["Fifth", "Sixth", "Seventh", "Ninth"], answerIndex: 1, explain: "The Sixth Amendment guarantees criminal jury trials." },
      { q: "Which amendment bars cruel and unusual punishment?", options: ["Sixth", "Seventh", "Eighth", "Tenth"], answerIndex: 2, explain: "The Eighth Amendment prohibits cruel and unusual punishment and excessive bail." },
      { q: "What does the Tenth Amendment do?", options: ["Bans slavery", "Reserves powers to the states", "Establishes the draft", "Sets voting age"], answerIndex: 1, explain: "Powers not given to the federal government are reserved to the states or the people." },
      { q: "Which amendment protects the right to bear arms?", options: ["First", "Second", "Third", "Fourth"], answerIndex: 1, explain: "The Second Amendment protects the right to keep and bear arms." },
      { q: "When was the Bill of Rights ratified?", options: ["1776", "1789", "1791", "1865"], answerIndex: 2, explain: "The Bill of Rights was ratified on December 15, 1791." },
      { q: "Which amendment prevents government from quartering soldiers in private homes?", options: ["Second", "Third", "Fourth", "Fifth"], answerIndex: 1, explain: "The Third Amendment — rare in modern litigation but historically important." },
      { q: "The Ninth Amendment says...", options: ["Only listed rights exist", "People have rights beyond those listed", "States control all rights", "The President can grant rights"], answerIndex: 1, explain: "The Ninth Amendment makes clear the listed rights aren't exhaustive." },
    ],
  },
  {
    id: "q-vra",
    title: "Voting Rights History",
    description: "How the right to vote expanded over time.",
    emoji: "🗳️",
    questions: [
      { q: "Which amendment gave Black men the right to vote?", options: ["13th", "14th", "15th", "19th"], answerIndex: 2, explain: "The 15th Amendment (1870) prohibited denying the vote based on race." },
      { q: "Which amendment gave women the right to vote?", options: ["17th", "18th", "19th", "20th"], answerIndex: 2, explain: "The 19th Amendment was ratified in 1920." },
      { q: "When did the Voting Rights Act pass?", options: ["1954", "1964", "1965", "1972"], answerIndex: 2, explain: "The Voting Rights Act of 1965 banned literacy tests and other discriminatory practices." },
      { q: "Which amendment lowered the voting age to 18?", options: ["24th", "25th", "26th", "27th"], answerIndex: 2, explain: "The 26th Amendment (1971) was prompted by the Vietnam War draft." },
      { q: "What did Shelby County v. Holder (2013) do?", options: ["Expanded VRA", "Struck down the preclearance formula", "Created same-day registration", "Made voting a federal holiday"], answerIndex: 1, explain: "The Supreme Court invalidated the formula used to determine preclearance jurisdictions." },
      { q: "Which amendment banned poll taxes in federal elections?", options: ["22nd", "24th", "26th", "27th"], answerIndex: 1, explain: "The 24th Amendment (1964) banned poll taxes in federal elections." },
      { q: "What was the Selma march in 1965 protesting?", options: ["Vietnam War", "Voting rights barriers", "School segregation", "Fair housing"], answerIndex: 1, explain: "The Selma to Montgomery marches pressured Congress to pass the Voting Rights Act." },
      { q: "Roughly when were Native Americans granted U.S. citizenship?", options: ["1776", "1865", "1924", "1965"], answerIndex: 2, explain: "The Indian Citizenship Act of 1924 granted citizenship — though some states still blocked voting." },
      { q: "What is 'preclearance' under the VRA?", options: ["Pre-screening voters", "Federal review of election law changes", "Early voting", "Voter ID approval"], answerIndex: 1, explain: "Certain jurisdictions had to get federal approval before changing election laws." },
      { q: "What is gerrymandering?", options: ["Voter intimidation", "Drawing district lines for partisan advantage", "Foreign interference", "Ballot stuffing"], answerIndex: 1, explain: "Gerrymandering manipulates district boundaries to favor a party." },
    ],
  },
  {
    id: "q-congress",
    title: "How Congress Works",
    description: "House, Senate, leadership, and committees.",
    emoji: "🏛",
    questions: [
      { q: "How many members are in the House of Representatives?", options: ["100", "435", "538", "535"], answerIndex: 1, explain: "The House has 435 voting members." },
      { q: "How many U.S. Senators are there?", options: ["50", "100", "200", "435"], answerIndex: 1, explain: "Two senators per state × 50 states = 100." },
      { q: "How long is a House term?", options: ["2 years", "4 years", "6 years", "Life"], answerIndex: 0, explain: "Representatives are elected every 2 years." },
      { q: "How long is a Senate term?", options: ["2 years", "4 years", "6 years", "Life"], answerIndex: 2, explain: "Senators serve 6-year terms, with about 1/3 of the Senate up every 2 years." },
      { q: "Who presides over the Senate?", options: ["Speaker of the House", "Vice President", "Senate Majority Leader", "Chief Justice"], answerIndex: 1, explain: "The Vice President is the President of the Senate but only votes to break ties." },
      { q: "What is a filibuster?", options: ["Quick vote", "Extended debate to delay or block a vote", "Committee hearing", "Closed-door meeting"], answerIndex: 1, explain: "A filibuster delays Senate action; cloture (60 votes) ends it." },
      { q: "What does 'cloture' do?", options: ["Starts debate", "Ends debate", "Calls a recess", "Schedules a vote on a bill"], answerIndex: 1, explain: "Cloture requires 60 votes to end debate in the Senate." },
      { q: "Where do most bills get worked on in detail?", options: ["The floor", "Committees", "The President's office", "Public hearings only"], answerIndex: 1, explain: "Committees do the detailed work on legislation." },
      { q: "Who is third in the line of presidential succession?", options: ["Vice President", "Speaker of the House", "Senate Majority Leader", "Secretary of State"], answerIndex: 1, explain: "After the VP, the Speaker of the House is next in line." },
      { q: "Which power belongs only to the Senate?", options: ["Originating revenue bills", "Confirming federal judges", "Articles of impeachment", "Choosing the President if no majority"], answerIndex: 1, explain: "The Senate confirms presidential appointments and ratifies treaties; the House originates revenue bills and impeaches." },
    ],
  },
];

/* ---------------- USERS ---------------- */
export const users: User[] = [
  {
    id: "u1",
    handle: "@maya.j",
    displayName: "Maya Johnson",
    avatar: "🌻",
    avatarBg: "hsl(43 96% 56%)",
    civicIndex: 1240,
    outlook: {
      values: "Progressive",
      topIssues: ["Healthcare", "Climate"],
      identityTags: ["Educator", "Urban", "First-Generation Voter"],
      stances: { Healthcare: "left", Climate: "left", Economy: "left", Education: "left", Immigration: "left", "Criminal Justice": "left", "Foreign Policy": "center", "Gun Policy": "left" },
    },
    bio: "8th grade civics teacher. Brooklyn-born, ATL-living.",
    completedQuizIds: ["q-bill", "q-electoral", "q-bor", "q-vra", "q-congress"],
    perfectQuizIds: ["q-bill", "q-bor", "q-congress"],
  },
  {
    id: "u2",
    handle: "@_jdiaz",
    displayName: "Javier Diaz",
    avatar: "⚓",
    avatarBg: "hsl(213 78% 52%)",
    civicIndex: 720,
    outlook: {
      values: "Center-Right",
      topIssues: ["Foreign Policy", "Economy"],
      identityTags: ["Veteran", "Small Business Owner", "Suburban"],
      stances: { Healthcare: "center", Climate: "center", Economy: "right", Education: "center", Immigration: "right", "Criminal Justice": "right", "Foreign Policy": "right", "Gun Policy": "right" },
    },
    bio: "Marine Corps vet. Coffee shop owner in Tampa.",
    completedQuizIds: ["q-bill", "q-electoral", "q-congress", "q-vra"],
    perfectQuizIds: ["q-electoral", "q-congress"],
  },
  {
    id: "u3",
    handle: "@priya.r",
    displayName: "Priya Raman",
    avatar: "📚",
    avatarBg: "hsl(270 60% 60%)",
    civicIndex: 410,
    outlook: {
      values: "Center-Left",
      topIssues: ["Education", "Healthcare"],
      identityTags: ["Student", "First-Generation Voter", "Urban"],
      stances: { Healthcare: "left", Climate: "left", Economy: "center", Education: "left", Immigration: "center", "Criminal Justice": "center", "Foreign Policy": "center", "Gun Policy": "left" },
    },
    bio: "Pre-law at Emory. Volunteer voter registrar.",
    completedQuizIds: ["q-bill", "q-bor", "q-vra"],
    perfectQuizIds: ["q-bor"],
  },
  {
    id: "u4",
    handle: "@thompson.r",
    displayName: "Robert Thompson",
    avatar: "🌾",
    avatarBg: "hsl(152 60% 42%)",
    civicIndex: 305,
    outlook: {
      values: "Conservative",
      topIssues: ["Economy", "Gun Policy"],
      identityTags: ["Rural", "Small Business Owner", "Faith-Based"],
      stances: { Healthcare: "right", Climate: "center", Economy: "right", Education: "center", Immigration: "right", "Criminal Justice": "right", "Foreign Policy": "right", "Gun Policy": "right" },
    },
    bio: "Third-gen farmer in south Georgia.",
    completedQuizIds: ["q-bill", "q-electoral", "q-congress"],
    perfectQuizIds: [],
  },
  {
    id: "u5",
    handle: "@dani_libre",
    displayName: "Dani Park",
    avatar: "🗽",
    avatarBg: "hsl(213 78% 52%)",
    civicIndex: 180,
    outlook: {
      values: "Libertarian",
      topIssues: ["Criminal Justice", "Economy"],
      identityTags: ["Student", "Urban"],
      stances: { Healthcare: "right", Climate: "center", Economy: "right", Education: "center", Immigration: "left", "Criminal Justice": "left", "Foreign Policy": "left", "Gun Policy": "right" },
    },
    bio: "CS senior. Big into criminal-justice reform.",
    completedQuizIds: ["q-bill", "q-bor"],
    perfectQuizIds: [],
  },
  {
    id: "u6",
    handle: "@new.sam",
    displayName: "Sam Cole",
    avatar: "🌱",
    avatarBg: "hsl(222 15% 45%)",
    civicIndex: 40,
    outlook: {
      values: "Moderate",
      topIssues: ["Healthcare", "Education"],
      identityTags: ["First-Generation Voter", "Suburban"],
      stances: { Healthcare: "center", Climate: "center", Economy: "center", Education: "center", Immigration: "center", "Criminal Justice": "center", "Foreign Policy": "center", "Gun Policy": "center" },
    },
    bio: "Just trying to learn. First election cycle.",
    completedQuizIds: [],
    perfectQuizIds: [],
  },
];

/* ---------------- POSTS ---------------- */
// Built around real legislation: CHIPS Act, Student Loan Relief, IRA, Voting Rights Advancement Act
export const initialPosts: Post[] = [
  {
    id: "p1",
    authorId: "u1",
    text: "Reading the CHIPS Act fine print: the $52B isn't a giveaway, it's matched by private capital and conditioned on workforce training. This is industrial policy done right.",
    postedAt: hoursAgo(2),
    voteContext: {
      billNumber: "H.R. 4346",
      billTitle: "CHIPS and Science Act",
      repName: "Sen. Warnock",
      repPosition: "Yea",
      result: "Passed",
      date: "2022-08-09",
    },
    agrees: 142,
    disagrees: 18,
    flagCount: 0,
    replies: [
      { id: "r1", authorId: "u2", text: "Agree on the workforce piece. The conditions are what make this fiscally responsible.", postedAt: hoursAgo(1) },
      { id: "r2", authorId: "u4", text: "Skeptical of the matched-funding claim — would love a source.", postedAt: hoursAgo(1) },
    ],
  },
  {
    id: "p2",
    authorId: "u2",
    text: "Student loan forgiveness without addressing tuition cost = treating the symptom, not the disease. Where's the conversation about why college costs 3x what it did in 1990?",
    postedAt: hoursAgo(4),
    voteContext: {
      billNumber: "H.R. 4521",
      billTitle: "Student Loan Transparency & Relief Act",
      repName: "Rep. Salazar",
      repPosition: "Nay",
      result: "Passed",
      date: "2026-03-12",
    },
    agrees: 89,
    disagrees: 64,
    flagCount: 0,
    replies: [
      { id: "r3", authorId: "u3", text: "Both/and, not either/or. The relief helps people now; cost reform is the long fight.", postedAt: hoursAgo(3) },
      { id: "r4", authorId: "u1", text: "Fair point on root causes. The transparency requirements in HR 4521 are actually a step toward that.", postedAt: hoursAgo(3) },
    ],
  },
  {
    id: "p3",
    authorId: "u3",
    text: "The IRA's prescription drug negotiation provision is going to save Medicare an estimated $98B over a decade. That's not partisan — that's math.",
    postedAt: hoursAgo(6),
    voteContext: {
      billNumber: "H.R. 5376",
      billTitle: "Inflation Reduction Act",
      repName: "Sen. Ossoff",
      repPosition: "Yea",
      result: "Passed",
      date: "2022-08-16",
    },
    agrees: 211,
    disagrees: 47,
    flagCount: 1,
    replies: [
      { id: "r5", authorId: "u4", text: "The CBO score has been revised more than once. Worth being precise about which estimate.", postedAt: hoursAgo(5) },
      { id: "r6", authorId: "u3", text: "Fair — most recent CBO estimate is $98.5B (Feb 2024). I'll add that to the post.", postedAt: hoursAgo(5) },
    ],
  },
  {
    id: "p4",
    authorId: "u4",
    text: "Voting Rights Advancement Act died in the Senate again. Whatever your politics, having clear federal standards for elections shouldn't be controversial.",
    postedAt: hoursAgo(10),
    voteContext: {
      billNumber: "S. 4",
      billTitle: "John R. Lewis Voting Rights Advancement Act",
      repName: "Sen. Sanders",
      repPosition: "Yea",
      result: "Failed",
      date: "2022-01-19",
    },
    agrees: 178,
    disagrees: 22,
    flagCount: 0,
    replies: [
      { id: "r7", authorId: "u1", text: "Surprising and refreshing to see this take. Common ground is possible.", postedAt: hoursAgo(9) },
    ],
  },
  {
    id: "p5",
    authorId: "u5",
    text: "If we're going to subsidize chip manufacturing, we should also be auditing the antitrust implications. Concentration in 3 firms isn't 'competition.'",
    postedAt: hoursAgo(12),
    voteContext: {
      billNumber: "H.R. 4346",
      billTitle: "CHIPS and Science Act",
      repName: "Sen. Sanders",
      repPosition: "Yea",
      result: "Passed",
      date: "2022-08-09",
    },
    agrees: 67,
    disagrees: 12,
    flagCount: 0,
    replies: [],
  },
  {
    id: "p6",
    authorId: "u1",
    text: "PSA: even small monthly donations to local races punch way above their weight. State legislatures decide more of your daily life than Congress does.",
    postedAt: hoursAgo(18),
    agrees: 320,
    disagrees: 14,
    flagCount: 0,
    replies: [
      { id: "r8", authorId: "u3", text: "Truth. My state house race was decided by 612 votes last cycle.", postedAt: hoursAgo(17) },
    ],
  },
  {
    id: "p7",
    authorId: "u2",
    text: "Inflation Reduction Act spent $369B on climate. Whether you agree or not, this is the largest single climate investment in U.S. history. Worth understanding what's actually in it.",
    postedAt: hoursAgo(22),
    voteContext: {
      billNumber: "H.R. 5376",
      billTitle: "Inflation Reduction Act",
      repName: "Sen. Warnock",
      repPosition: "Yea",
      result: "Passed",
      date: "2022-08-16",
    },
    agrees: 156,
    disagrees: 38,
    flagCount: 0,
    replies: [],
  },
  {
    id: "p8",
    authorId: "u6",
    text: "honestly I don't know enough about the voting rights bill to have an opinion yet but I'm trying to learn",
    postedAt: hoursAgo(30),
    agrees: 24,
    disagrees: 3,
    flagCount: 0,
    replies: [
      { id: "r9", authorId: "u1", text: "That's the most civic thing you can say. Take the Voting Rights History quiz — solid 10-min primer.", postedAt: hoursAgo(29) },
    ],
  },
];

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600 * 1000).toISOString();
}

/* ---------------- HELPERS ---------------- */
export const getUser = (id: string) => users.find((u) => u.id === id)!;

/** Sort posts: (1) tier of poster (higher first), (2) has voteContext, (3) recency, (4) engagement */
export const sortFeed = (posts: Post[], usersList: User[] = users): Post[] => {
  const userMap = new Map(usersList.map((u) => [u.id, u]));
  return [...posts].sort((a, b) => {
    const ua = userMap.get(a.authorId)!;
    const ub = userMap.get(b.authorId)!;
    const tierDiff = tierRank(tierForScore(ub.civicIndex)) - tierRank(tierForScore(ua.civicIndex));
    if (tierDiff !== 0) return tierDiff;
    const ctxDiff = (b.voteContext ? 1 : 0) - (a.voteContext ? 1 : 0);
    if (ctxDiff !== 0) return ctxDiff;
    const timeDiff = new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    if (timeDiff !== 0) return timeDiff;
    return (b.agrees + b.replies.length) - (a.agrees + a.replies.length);
  });
};

export const formatTimeAgo = (iso: string): string => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return `${Math.round(diff)}s`;
  if (diff < 3600) return `${Math.round(diff / 60)}m`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h`;
  return `${Math.round(diff / 86400)}d`;
};
