export interface Word {
  term: string;
  /** What the letters stand for, or its other name. */
  full?: string;
  meaning: string;
}

export interface LevelInfo {
  id: "load" | "sort" | "lake" | "bronze" | "silver" | "gold" | "change" | "repeat" | "dashboard";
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
      { term: "CRM", full: "Customer relationship management", meaning: "the system that remembers people" },
      { term: "ERP", full: "Enterprise resource planning", meaning: "the system that remembers money and things we sell" },
      { term: "Ingestion", meaning: "bringing data from many places into one" },
      { term: "Primary key", meaning: "a number that belongs to one row only" },
    ],
  },
  {
    id: "sort",
    name: "Helpers",
    term: "OLTP / OLAP",
    why: "One system is built to save quickly. Another is built to answer big questions. Mixing them up makes both slow.",
    title: "Who should do this job?",
    task: "",
    praise: "One click, and big questions got four times easier.",
    hints: ["One person or one row? Ask the Counter.", "Words like most, total or compare? Ask the Detective.", "Same boxes, new shelves. Count how many shelves you must open."],
    tools: "PostgreSQL keeps rows together. Snowflake, BigQuery and Parquet files keep columns together.",
    words: [
      { term: "OLTP", full: "Online transaction processing", meaning: "built to save one small thing, fast" },
      { term: "OLAP", full: "Online analytical processing", meaning: "built to read a lot and answer big questions" },
      { term: "Normalisation", meaning: "splitting data into linked tables, so nothing is written twice" },
      { term: "Row store", meaning: "keeps each row together, good for saving" },
      { term: "Column store", meaning: "keeps each column together, good for adding up" },
    ],
  },
  {
    id: "lake",
    name: "Lake",
    term: "Data Lake",
    why: "Data comes in many shapes: tables, spreadsheets, app messages, plain text. We need one place that takes everything before we tidy it.",
    title: "Where can all of this go?",
    task: "Four very different files have arrived. Pick a home that takes them all.",
    praise: "Splash! The lake takes everything, and we sort it out later.",
    hints: ["Look at the files. Are they all neat tables?", "A warehouse wants its shelves planned first.", "A lake never says no. That is handy, but somebody still has to clean up."],
    tools: "Amazon S3, Azure Data Lake and Google Cloud Storage hold data lakes.",
    words: [
      { term: "Data lake", meaning: "cheap storage that takes any kind of file" },
      { term: "Data warehouse", meaning: "neat tables, ready for questions" },
      { term: "Lakehouse", meaning: "a lake with warehouse-style tables on top" },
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
      { term: "Bronze", full: "Raw layer", meaning: "data just as it came, mess and all" },
      { term: "Medallion", meaning: "the Bronze, Silver, Gold way of cleaning data step by step" },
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
      { term: "Silver", full: "Clean layer", meaning: "the same data, cleaned" },
      { term: "Deduplication", meaning: "removing copies of the same row" },
      { term: "Quarantine", meaning: "a safe place for rows we can't trust yet" },
      { term: "Reconciliation", meaning: "counting rows in and out, to prove nothing got lost" },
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
      { term: "Gold", full: "Business layer", meaning: "data shaped so questions are easy" },
      { term: "Star schema", meaning: "one fact table with dimensions around it" },
      { term: "Fact", meaning: "the number in the middle" },
      { term: "Dimension", meaning: "the who, what, where and when around it" },
      { term: "Aggregation", meaning: "many rows added up into one number" },
      { term: "Data mart", meaning: "a small Gold area made for one team" },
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
      { term: "CDC", full: "Change data capture", meaning: "send only the rows that changed" },
      { term: "SCD", full: "Slowly changing dimension", meaning: "what we do when a detail, like a city, changes" },
      { term: "SCD Type 1", meaning: "write over the old value, so the past is lost" },
      { term: "SCD Type 2", meaning: "keep the old row and add a new one, with dates" },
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
      { term: "Idempotency", meaning: "run it once or many times, and the answer is the same" },
      { term: "Append", meaning: "always add new rows, so copies can creep in" },
      { term: "Merge", full: "Also called upsert", meaning: "update the row if it exists, add it if not" },
    ],
  },
  {
    id: "dashboard",
    name: "Show",
    term: "BI Layer",
    why: "All that work is for this moment: someone looks at a picture and knows what to do next.",
    title: "Show it in a BI tool",
    task: "",
    praise: "You can prove where every number came from!",
    hints: ["Each point of your star can become a chart.", "Try both tools. They look different, but the total is the same.", "If someone asks where a number came from, follow it backwards."],
    tools: "Tableau, Power BI and Looker are BI tools.",
    words: [
      { term: "BI layer", full: "Business intelligence", meaning: "where people see data as charts" },
      { term: "Measure", meaning: "a number to add up, like amount" },
      { term: "Dashboard", meaning: "many charts on one page" },
      { term: "Data lineage", meaning: "the path a number took, back to where it began" },
    ],
  },
];

/** Ideas that sit around the whole pipeline rather than in one stage. */
export const EXTRA_WORDS: Word[] = [
  { term: "Data pipeline", meaning: "all these stages joined up, so data flows by itself" },
  { term: "ETL", full: "Extract, transform, load", meaning: "clean the data first, then store it" },
  { term: "ELT", full: "Extract, load, transform", meaning: "store the data first, then clean it, as we do here" },
  { term: "Orchestration", meaning: "a timetable that runs each stage in the right order" },
  { term: "Batch", meaning: "data moves in groups, such as once a night" },
  { term: "Streaming", meaning: "data moves the moment it happens" },
  { term: "Partitioning", meaning: "splitting a big table, often by date, so we read only one part" },
  { term: "Data quality test", meaning: "a rule that checks the data, such as no empty amounts" },
];
