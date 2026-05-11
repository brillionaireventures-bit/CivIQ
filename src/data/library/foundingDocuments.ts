// Source: National Archives (archives.gov). Summaries are factual and unbiased.

export interface FoundingDocument {
  id: string;
  title: string;
  year: number;
  author: string;
  summary: string;
  significance: string;
  sourceUrl: string;
}

export const FOUNDING_DOCUMENTS: FoundingDocument[] = [
  {
    id: "declaration-of-independence",
    title: "Declaration of Independence",
    year: 1776,
    author: "Drafted by Thomas Jefferson; adopted by the Second Continental Congress",
    summary:
      "Adopted on July 4, 1776, the Declaration announced the separation of the thirteen American colonies from Great Britain and articulated the philosophical basis for self-government.",
    significance:
      "Established the principle that governments derive their just powers from the consent of the governed and listed grievances against the British Crown.",
    sourceUrl: "https://www.archives.gov/founding-docs/declaration",
  },
  {
    id: "articles-of-confederation",
    title: "Articles of Confederation",
    year: 1781,
    author: "Drafted by the Continental Congress",
    summary:
      "Ratified in 1781, the Articles served as the first written framework of government for the United States, creating a confederation of sovereign states with a weak central government.",
    significance:
      "Demonstrated the limits of a decentralized national government and led directly to the Constitutional Convention of 1787.",
    sourceUrl: "https://www.archives.gov/milestone-documents/articles-of-confederation",
  },
  {
    id: "constitution",
    title: "United States Constitution",
    year: 1787,
    author: "Constitutional Convention delegates; Gouverneur Morris drafted the final text",
    summary:
      "Signed on September 17, 1787 and ratified in 1788, the Constitution established the framework of the federal government, dividing power among three branches and between federal and state governments.",
    significance:
      "Remains the supreme law of the United States and the oldest written national constitution still in use.",
    sourceUrl: "https://www.archives.gov/founding-docs/constitution",
  },
  {
    id: "bill-of-rights",
    title: "Bill of Rights",
    year: 1791,
    author: "Drafted by James Madison",
    summary:
      "The first ten amendments to the Constitution, ratified on December 15, 1791, enumerating specific protections of individual liberty and limits on government power.",
    significance:
      "Guarantees fundamental rights including freedom of speech, religion, the press, due process, and protection against unreasonable searches.",
    sourceUrl: "https://www.archives.gov/founding-docs/bill-of-rights",
  },
  {
    id: "federalist-papers",
    title: "The Federalist Papers",
    year: 1788,
    author: "Alexander Hamilton, James Madison, and John Jay (under the pseudonym 'Publius')",
    summary:
      "A series of 85 essays published between 1787 and 1788 arguing for ratification of the Constitution.",
    significance:
      "Widely cited as an authoritative interpretation of the Constitution's original meaning and intent.",
    sourceUrl: "https://guides.loc.gov/federalist-papers",
  },
  {
    id: "emancipation-proclamation",
    title: "Emancipation Proclamation",
    year: 1863,
    author: "President Abraham Lincoln",
    summary:
      "Issued on January 1, 1863, the proclamation declared that enslaved people in Confederate states 'are, and henceforward shall be free.'",
    significance:
      "Reframed the Civil War as a fight against slavery and laid the groundwork for the Thirteenth Amendment, which abolished slavery in 1865.",
    sourceUrl: "https://www.archives.gov/milestone-documents/emancipation-proclamation",
  },
];
