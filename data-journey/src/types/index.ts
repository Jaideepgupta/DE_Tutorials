export type Stage =
  | "CAPTURE"
  | "INGEST"
  | "STORE"
  | "CLEAN"
  | "MODEL"
  | "SERVE"
  | "CHANGE"
  | "ORCHESTRATE";

export type DomainType = "ECOMMERCE" | "HOSPITAL" | "REAL_ESTATE" | "MANUFACTURING";

export type OrderStatus = "PLACED" | "RETURNED";

/** How the nightly export writes an order: inconsistent text, and sometimes no price. */
export interface ExportedValues {
  customer: string;
  price: number | null;
  date: string;
}

export interface OrderDraft {
  customer: string;
  type: string;
  product: string;
  price: number;
  /** ISO timestamp of when the order really happened. */
  eventTime: string;
  exported: ExportedValues;
}

/** A row in the source application (OLTP). `seq` grows with every insert or update. */
export interface SourceOrder extends OrderDraft {
  id: string;
  customerId: string;
  status: OrderStatus;
  seq: number;
}

/** One version of a customer. `validFrom` is null for the first version. */
export interface CustomerVersion {
  customerId: string;
  name: string;
  city: string;
  validFrom: string | null;
  seq: number;
}

export interface BronzeRow {
  orderId: string;
  customerId: string;
  customer: string;
  type: string;
  product: string;
  price: number | null;
  date: string;
  status: OrderStatus;
  eventTime: string;
  seq: number;
}

export type LoadMode = "FULL" | "INCREMENTAL";

export interface Load {
  id: number;
  attempt: number;
  mode: LoadMode;
  status: "PARTIAL" | "COMPLETE";
  rows: BronzeRow[];
  customers: CustomerVersion[];
}

export interface SilverRow extends Omit<BronzeRow, "price"> {
  price: number;
}

export interface Silver {
  rows: SilverRow[];
  quarantined: { row: BronzeRow; reason: string }[];
  duplicatesRemoved: number;
  customers: CustomerVersion[];
}

export interface DimCustomer {
  key: number;
  customerId: string;
  name: string;
  city: string;
  validFrom: string | null;
  validTo: string | null;
  isCurrent: boolean;
}

export interface DimSimple {
  key: number;
  name: string;
}

export interface Fact {
  orderId: string;
  customerKey: number;
  productKey: number;
  typeKey: number;
  date: string;
  status: OrderStatus;
  /** Net revenue: zero once an order is returned. */
  amount: number;
  seq: number;
}

export interface Gold {
  facts: Fact[];
  dimCustomer: DimCustomer[];
  dimProduct: DimSimple[];
  dimType: DimSimple[];
}
