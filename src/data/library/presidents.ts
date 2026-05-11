// TODO: paste content here.
// Stub exports below let GovernmentDirectory.tsx compile until real data is pasted.

export interface CabinetMember {
  role: string;
  name: string;
  since?: string;
  party?: string;
}

export interface SupremeCourtJustice {
  name: string;
  role: "Chief Justice" | "Associate Justice";
  appointedBy?: string;
  appointedYear?: number;
}

export interface President {
  number: number;
  name: string;
  party: string;
  termStart: string;
  termEnd?: string;
}

export const PRESIDENTS: President[] = [];
export const CURRENT_CABINET: CabinetMember[] = [];
export const SUPREME_COURT_JUSTICES: SupremeCourtJustice[] = [];
