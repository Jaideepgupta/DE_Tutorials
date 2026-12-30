export type WorldId = "hospital" | "realEstate" | "manufacturing" | "wealth";

/** The five things every bill tells us. They become the pieces of the star. */
export type Piece = "who" | "what" | "where" | "when" | "amount";

export interface SourceTable {
  name: string;
  /** The first column is always the key. */
  columns: string[];
}

export interface World {
  id: WorldId;
  name: string;
  /** What one bill is called here. */
  bill: string;
  bills: string;
  labels: Record<Piece, string>;
  crm: SourceTable[];
  erp: SourceTable[];
  people: { name: string; city: string }[];
  newCity: string;
  items: { name: string; price: number }[];
  places: string[];
}

export const WORLDS: World[] = [
  {
    id: "hospital",
    name: "Hospital",
    bill: "bill",
    bills: "bills",
    labels: { who: "Patient", what: "Treatment", where: "Branch", when: "Date", amount: "Amount" },
    crm: [
      { name: "Patients", columns: ["patient_id", "name", "city"] },
      { name: "Appointments", columns: ["visit_id", "patient_id", "found_us_by"] },
    ],
    erp: [
      { name: "Bills", columns: ["bill_id", "patient_id", "treatment_id", "date", "amount"] },
      { name: "Treatments", columns: ["treatment_id", "name", "branch"] },
    ],
    people: [{ name: "Asha", city: "Delhi" }, { name: "Ravi", city: "Jaipur" }, { name: "Meena", city: "Kanpur" }, { name: "Kabir", city: "Delhi" }],
    newCity: "Pune",
    items: [{ name: "Check-up", price: 500 }, { name: "X-ray", price: 1200 }, { name: "Surgery", price: 8000 }],
    places: ["Lake Road", "Green Park"],
  },
  {
    id: "realEstate",
    name: "Real estate",
    bill: "booking",
    bills: "bookings",
    labels: { who: "Buyer", what: "Home", where: "Project", when: "Date", amount: "Amount" },
    crm: [
      { name: "Buyers", columns: ["buyer_id", "name", "city"] },
      { name: "Site visits", columns: ["visit_id", "buyer_id", "found_us_by"] },
    ],
    erp: [
      { name: "Bookings", columns: ["booking_id", "buyer_id", "home_id", "date", "amount"] },
      { name: "Homes", columns: ["home_id", "type", "project"] },
    ],
    people: [{ name: "Neha", city: "Noida" }, { name: "Arjun", city: "Delhi" }, { name: "Farah", city: "Agra" }, { name: "Dev", city: "Noida" }],
    newCity: "Mumbai",
    items: [{ name: "2-room flat", price: 6000000 }, { name: "3-room flat", price: 9000000 }, { name: "Villa", price: 20000000 }],
    places: ["River View", "Palm Court"],
  },
  {
    id: "manufacturing",
    name: "Factory",
    bill: "invoice",
    bills: "invoices",
    labels: { who: "Dealer", what: "Product", where: "Plant", when: "Date", amount: "Amount" },
    crm: [
      { name: "Dealers", columns: ["dealer_id", "name", "city"] },
      { name: "Enquiries", columns: ["enquiry_id", "dealer_id", "found_us_by"] },
    ],
    erp: [
      { name: "Invoices", columns: ["invoice_id", "dealer_id", "product_id", "date", "amount"] },
      { name: "Products", columns: ["product_id", "name", "plant"] },
    ],
    people: [{ name: "Sunil", city: "Surat" }, { name: "Anita", city: "Indore" }, { name: "Imran", city: "Bhopal" }, { name: "Gita", city: "Surat" }],
    newCity: "Chennai",
    items: [{ name: "Pump", price: 12000 }, { name: "Motor", price: 25000 }, { name: "Gearbox", price: 60000 }],
    places: ["North plant", "South plant"],
  },
  {
    id: "wealth",
    name: "Bank",
    bill: "deposit",
    bills: "deposits",
    labels: { who: "Client", what: "Fund", where: "Branch", when: "Date", amount: "Amount" },
    crm: [
      { name: "Clients", columns: ["client_id", "name", "city"] },
      { name: "Meetings", columns: ["meeting_id", "client_id", "found_us_by"] },
    ],
    erp: [
      { name: "Deposits", columns: ["deposit_id", "client_id", "fund_id", "date", "amount"] },
      { name: "Funds", columns: ["fund_id", "name", "branch"] },
    ],
    people: [{ name: "Leela", city: "Kochi" }, { name: "Vikram", city: "Mysuru" }, { name: "Zoya", city: "Goa" }, { name: "Harsh", city: "Kochi" }],
    newCity: "Bengaluru",
    items: [{ name: "Bond fund", price: 20000 }, { name: "Gold fund", price: 35000 }, { name: "Share fund", price: 80000 }],
    places: ["Main Street", "Station Road"],
  },
];
