import { Link } from "react-router-dom";

const About = () => (
  <main className="mx-auto max-w-2xl space-y-6 px-6 py-12">
    <Link to="/" className="font-semibold underline">
      ← Back to CivIQ
    </Link>

    <h1 className="text-4xl font-bold text-foreground">About CivIQ</h1>
    <p className="text-muted-foreground">
      CivIQ helps you explore representatives, understand public decisions, and build civic
      knowledge. It is an independent project and does not represent a government agency.
    </p>

    <h2 className="text-xl font-bold text-foreground">Check the original record</h2>
    <p className="text-muted-foreground">
      Prototype screens contain sample representatives, votes, news, and social posts. These are not
      a verified current record. Confirm information with the original publisher before acting on it.
    </p>
    <ul className="list-disc space-y-3 pl-6 text-muted-foreground">
      <li>
        <a className="underline" href="https://www.congress.gov" target="_blank" rel="noopener noreferrer">
          Congress.gov — legislation and congressional records
        </a>
      </li>
      <li>
        <a className="underline" href="https://www.house.gov/representatives" target="_blank" rel="noopener noreferrer">
          U.S. House — representatives
        </a>
      </li>
      <li>
        <a className="underline" href="https://www.senate.gov/senators/" target="_blank" rel="noopener noreferrer">
          U.S. Senate — senators
        </a>
      </li>
      <li>
        <a className="underline" href="https://vote.gov" target="_blank" rel="noopener noreferrer">
          Vote.gov — voter registration information
        </a>
      </li>
    </ul>

    <h2 className="text-xl font-bold text-foreground">Your activity in this version</h2>
    <p className="text-muted-foreground">
      Tracked representatives and completed learning guides are saved on this device. Social posts
      and reactions are a local demonstration, not a public network. Clearing site data removes
      local progress.
    </p>

    <div className="flex gap-6">
      <Link to="/privacy" className="underline">
        Privacy policy
      </Link>
      <Link to="/terms" className="underline">
        Terms
      </Link>
    </div>
  </main>
);

export default About;
