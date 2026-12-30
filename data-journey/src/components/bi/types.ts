import type { Bill, Dimension } from "../../game/rules";
import type { World } from "../../game/worlds";

export const DIMENSIONS: Dimension[] = ["what", "when", "who", "where"];

/** What each pretend BI tool receives. Both read the same bills. */
export interface BiProps {
  world: World;
  bills: Bill[];
  charts: Dimension[];
  onAdd: (dimension: Dimension) => void;
  /** The field the "Show me" hand should point at. */
  target?: Dimension;
}
