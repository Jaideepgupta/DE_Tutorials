export interface Word {
  term: string;
  meaning: string;
}

export interface LevelInfo {
  id: "load" | "sort" | "bronze" | "silver" | "gold" | "change" | "repeat" | "dashboard";
  /** The simple name, used in ELI5 mode. */
  name: string;
  /** The real name, used in Engineer mode. */
  term: string;
  why: string;
  title: string;
  task: string;
  praise: string;
  hints: string[];
  /** Tools people use for this at work. */
  tools: string;
  words: Word[];
}

export const LEVELS: LevelInfo[] = [
  {
    id: "load",
    name: "Collect",
    term: "Ingest",
    why: "The people data and the money data live in different systems. To see the whole story, we first bring them together.",
    title: "Load the truck",
    task: "Our data lives in two buildings. Tap all four boxes to load them.",
    praise: "All loaded! Everything is on its way to one place.",
    hints: ["Pink boxes know people. Green boxes know money.", "The little key is each row's own number, so rows never get mixed up.", "The first number in the first pink box is in a green box too. That is how they join later."],
    tools: "Salesforce is a CRM. SAP is an ERP. Fivetran and Airbyte are trucks.",
    words: [
      { term: "CRM", meaning: "remembers people" },
      { term: "ERP", meaning: "remembers money and things we sell" },
      { term: "Ingestion", meaning: "bringing data from many places into one" },
    ],
  },
  {
    id: "sort",
    name: "Helpers",
    term: "OLTP / OLAP",
    why: "One system is built to save quickly. Another is built to answer big questions. Mixing them up makes both slow.",
    title: "Who should do this job?",
    task: "The Counter is fast at one small thing. The Detective reads everything.",
    praise: "You know who to ask! That's why we move data out of the Counter.",
    hints: ["One person or one row? Ask the Counter.", "Words like most, total or compare? Ask the Detective.", "Watch the little table light up: a row for the Counter, a column for the Detective."],
    tools: "PostgreSQL is a Counter. Snowflake and BigQuery are Detectives.",
    words: [
      { term: "OLTP", meaning: "the Counter: saves one small thing at a time" },
      { term: "OLAP", meaning: "the Detective: reads lots to answer a big question" },
    ],
  },
  {
    id: "bronze",
    name: "Bronze",
    term: "Bronze",
    why: "Trucks break down and people make typing mistakes. If we keep the first copy untouched, we can always start again.",
    title: "Unload into Bronze",
    task: "",
    praise: "Safe! The first copy is always there if we need to start again.",
    hints: ["Bronze is like a photo of what arrived. You don't draw on the photo.", "When the truck breaks down, it starts again, so a box can arrive twice.", "If a cleaning rule is wrong one day, we come back here and try again."],
    tools: "Bronze often lives in cheap storage such as Amazon S3 or Azure Data Lake.",
    words: [
      { term: "Bronze", meaning: "data just as it came, mess and all" },
      { term: "Raw data", meaning: "data nobody has touched yet" },
    ],
  },
  {
    id: "silver",
    name: "Silver",
    term: "Silver",
    why: "One wrong row can make every total wrong. So we clean once, here, and everybody can trust the result.",
    title: "Clean it into Silver",
    task: "Four rows have a problem. Tap them.",
    praise: "Sparkling! And every row is accounted for.",
    hints: ["Look for the same number twice.", "Look for a name or a date written in a strange way.", "Look for an empty amount. We never guess it."],
    tools: "People write these rules in SQL, often with dbt or Databricks.",
    words: [
      { term: "Silver", meaning: "the same data, cleaned" },
      { term: "Quarantine", meaning: "a safe place for rows we can't trust yet" },
    ],
  },
  {
    id: "gold",
    name: "Gold",
    term: "Gold",
    why: "Nobody wants to read thousands of rows. They want answers, so we shape the data around the questions.",
    title: "Build the Gold star",
    task: "",
    praise: "Your star can answer questions! That's what Gold is for.",
    hints: ["Something you can add up goes in the middle.", "Words that describe it go around the outside.", "To answer a question, use the middle and just one point."],
    tools: "Gold tables are what Tableau and Power BI read.",
    words: [
      { term: "Gold", meaning: "data shaped so questions are easy" },
      { term: "Fact", meaning: "the number in the middle" },
      { term: "Dimension", meaning: "the who, what, where and when around it" },
    ],
  },
  {
    id: "change",
    name: "Change",
    term: "CDC / SCD",
    why: "Carrying everything again each day is slow. And when something changes, we should not forget how it was before.",
    title: "Something changed!",
    task: "",
    praise: "Only the changes travelled, and the past stayed true.",
    hints: ["Compare Yesterday and Today on each row.", "A box can be new, changed or gone.", "When someone moves house, their old bills still belong to the old city."],
    tools: "Debezium reads a database's diary. dbt snapshots remember old versions.",
    words: [
      { term: "CDC", meaning: "change data capture: carry only what changed" },
      { term: "SCD", meaning: "how we remember old versions. Type 1 rubs them out, Type 2 keeps them" },
    ],
  },
  {
    id: "repeat",
    name: "Repeat",
    term: "Idempotency",
    why: "Things fail and run again. A good pipeline gives the same answer however many times you run it.",
    title: "Oops, delivered twice!",
    task: "",
    praise: "Right! Pressing twice does no harm when boxes are matched.",
    hints: ["Trucks break down, so the same boxes will come again some day.", "Press each button twice and watch the total.", "A lift button works like this: press it five times and the lift still comes once."],
    tools: "In SQL, INSERT adds and MERGE matches.",
    words: [
      { term: "Idempotent", meaning: "do it once or many times, and the answer is the same" },
      { term: "Merge", meaning: "match on the number, then replace instead of adding" },
    ],
  },
  {
    id: "dashboard",
    name: "Show",
    term: "Dashboard",
    why: "All that work is for this moment: someone looks at a picture and knows what to do next.",
    title: "Make a dashboard",
    task: "",
    praise: "You made a dashboard from two messy buildings of data!",
    hints: ["Each point of your star can become a chart.", "Dates make a line. Names make bars.", "All the charts add up to the same total. If they didn't, something would be broken."],
    tools: "Tableau, Power BI and Looker are BI tools.",
    words: [
      { term: "BI tool", meaning: "turns data into pictures, like Tableau or Power BI" },
      { term: "Dashboard", meaning: "many charts on one page" },
    ],
  },
];
