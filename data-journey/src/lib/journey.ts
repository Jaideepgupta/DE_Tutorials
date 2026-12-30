import type { CustomerVersion, DomainType, Gold, Load, LoadMode, OrderDraft, Silver, SourceOrder } from "../types";
import { buildGold, buildSilver, ingest, MACHINES, runPipeline, type Machine } from "./pipeline";

/** Everything that exists right now, from the source tables to Gold. */
export interface Journey {
  domain: DomainType;
  orders: SourceOrder[];
  customers: CustomerVersion[];
  seq: number;
  loads: Load[];
  /** Highest `seq` already ingested; incremental loads only read past it. */
  watermark: number;
  machinesRun: Machine[];
  silver: Silver | null;
  gold: Gold | null;
}

export const emptyJourney = (domain: DomainType): Journey => ({
  domain,
  orders: [],
  customers: [],
  seq: 0,
  loads: [],
  watermark: 0,
  machinesRun: [],
  silver: null,
  gold: null,
});

export type JourneyAction =
  | { type: "SET_DOMAIN"; domain: DomainType }
  | { type: "RESET" }
  | { type: "ADD_ORDERS"; drafts: OrderDraft[]; cities: string[] }
  | { type: "RETURN_ORDER"; orderId: string }
  | { type: "MOVE_CUSTOMER"; customerId: string; city: string; movedAt: string }
  | { type: "INGEST"; mode: LoadMode; dropsConnection: boolean }
  | { type: "RUN_MACHINE"; machine: Machine }
  | { type: "RESTART_CLEANING" }
  | { type: "BUILD_GOLD" }
  | { type: "RUN_PIPELINE"; dropsConnection: boolean };

const ID_PREFIX: Record<DomainType, string> = {
  ECOMMERCE: "ORD-",
  HOSPITAL: "PAT-",
  REAL_ESTATE: "PROP-",
  MANUFACTURING: "DEF-",
};

const addOrders = (state: Journey, drafts: OrderDraft[], cities: string[]): Journey => {
  const customers = [...state.customers];
  const orders = [...state.orders];
  let seq = state.seq;

  for (const draft of drafts) {
    const name = draft.customer.trim();
    let customerId = customers.find((c) => c.name.toLowerCase() === name.toLowerCase())?.customerId;
    if (!customerId) {
      const position = new Set(customers.map((c) => c.customerId)).size;
      customerId = `C-${101 + position}`;
      customers.push({ customerId, name, city: cities[position % cities.length], validFrom: null, seq: ++seq });
    }
    // Sequential ids: random ones could collide, and dedupe would then drop a real order.
    const id = `${ID_PREFIX[state.domain]}${1001 + orders.length}`;
    orders.push({ ...draft, customer: name, id, customerId, status: "PLACED", seq: ++seq });
  }
  return { ...state, customers, orders, seq };
};

export const journeyReducer = (state: Journey, action: JourneyAction): Journey => {
  switch (action.type) {
    case "SET_DOMAIN":
      return emptyJourney(action.domain);
    case "RESET":
      return emptyJourney(state.domain);
    case "ADD_ORDERS":
      return addOrders(state, action.drafts, action.cities);
    case "RETURN_ORDER": {
      const seq = state.seq + 1;
      return {
        ...state,
        seq,
        orders: state.orders.map((o) => (o.id === action.orderId ? { ...o, status: "RETURNED", seq } : o)),
      };
    }
    case "MOVE_CUSTOMER": {
      const current = state.customers.findLast((c) => c.customerId === action.customerId);
      if (!current || current.city === action.city) return state;
      const seq = state.seq + 1;
      const moved = { ...current, city: action.city, validFrom: action.movedAt, seq };
      return { ...state, seq, customers: [...state.customers, moved] };
    }
    case "INGEST":
      // Silver and Gold keep serving the last good version until they are rebuilt.
      return { ...state, ...ingest(state, action.mode, action.dropsConnection), machinesRun: [] };
    case "RUN_MACHINE": {
      if (state.machinesRun.includes(action.machine)) return state;
      const machinesRun = [...state.machinesRun, action.machine];
      const isDone = machinesRun.length === MACHINES.length;
      return { ...state, machinesRun, silver: isDone ? buildSilver(state.loads) : state.silver };
    }
    case "RESTART_CLEANING":
      return { ...state, machinesRun: [] };
    case "BUILD_GOLD":
      return state.silver ? { ...state, gold: buildGold(state.silver) } : state;
    case "RUN_PIPELINE":
      return { ...state, ...runPipeline(state, action.dropsConnection), machinesRun: [...MACHINES] };
  }
};
