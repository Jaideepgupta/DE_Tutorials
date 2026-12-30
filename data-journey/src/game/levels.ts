export interface Word {
  term: string;
  meaning: string;
}

export interface LevelInfo {
  id: "load" | "sort" | "clean" | "star" | "change" | "dashboard";
  name: string;
  title: string;
  task: string;
  praise: string;
  words: Word[];
}

export const LEVELS: LevelInfo[] = [
  {
    id: "load",
    name: "Collect",
    title: "Load the truck",
    task: "Our data lives in two buildings. Tap all four boxes to load them.",
    praise: "All loaded! Everything is in one place now.",
    words: [
      { term: "CRM", meaning: "remembers people" },
      { term: "ERP", meaning: "remembers money and things we sell" },
      { term: "Ingestion", meaning: "bringing data from many places into one" },
    ],
  },
  {
    id: "sort",
    name: "Helpers",
    title: "Who should do this job?",
    task: "The Counter is fast at one small thing. The Detective reads everything.",
    praise: "You know who to ask! That's why we move data out of the Counter.",
    words: [
      { term: "OLTP", meaning: "the Counter: saves one small thing at a time" },
      { term: "OLAP", meaning: "the Detective: reads lots to answer a big question" },
    ],
  },
  {
    id: "clean",
    name: "Clean",
    title: "Find the three mistakes",
    task: "This data came in messy. Tap the rows that look wrong.",
    praise: "Sparkling! Bronze has turned into Silver.",
    words: [
      { term: "Bronze", meaning: "data just as it came, mess and all" },
      { term: "Silver", meaning: "the same data, cleaned" },
    ],
  },
  {
    id: "star",
    name: "Star",
    title: "Build the star",
    task: "Each piece answers one question. Tap where it belongs.",
    praise: "It's a star! Silver has turned into Gold.",
    words: [
      { term: "Fact", meaning: "the number in the middle" },
      { term: "Dimension", meaning: "the who, what, where and when around it" },
      { term: "Gold", meaning: "data shaped so questions are easy" },
    ],
  },
  {
    id: "change",
    name: "Change",
    title: "Something changed!",
    task: "",
    praise: "Nothing lost, nothing carried twice.",
    words: [
      { term: "CDC", meaning: "carry only what changed" },
      { term: "SCD", meaning: "how we remember old versions. Type 1 rubs them out, Type 2 keeps them" },
    ],
  },
  {
    id: "dashboard",
    name: "Show",
    title: "Make a dashboard",
    task: "",
    praise: "You made a dashboard from two messy buildings of data!",
    words: [
      { term: "BI tool", meaning: "turns data into pictures, like Tableau or Power BI" },
      { term: "Dashboard", meaning: "many charts on one page" },
    ],
  },
];
