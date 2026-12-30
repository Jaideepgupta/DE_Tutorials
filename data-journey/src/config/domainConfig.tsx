import React from "react";
import { Building2, ShoppingCart, Stethoscope, Factory } from "lucide-react";
import { DomainType } from "../types";

export interface DomainConfig {
  icon: React.ReactNode;
  label: string;
  fields: { customer: string; type: string; product: string; price: string; city: string };
  mockNames: string[];
  mockTypes: string[];
  mockProducts: string[];
  cities: string[];
  /** Table names in the warehouse. */
  model: { fact: string; customer: string; product: string; type: string };
  eli5Title: string;
  eli5Desc: string;
  eli5TableTitle: string;
  eli5TableDesc: string;
  tables: {
    bronzeSource: string;
    dashboardSales: string;
    lakeFolder: string;
    oltpCustomers: string;
    oltpOrders: string;
    oltpPayments: string;
    oltpProducts: string;
  };
}

export const DOMAIN_CONFIG: Record<DomainType, DomainConfig> = {
  ECOMMERCE: {
    icon: <ShoppingCart size={16} />,
    label: "E-Commerce",
    fields: { customer: "Customer Name", type: "Sales Channel", product: "Product", price: "Price (₹)", city: "City" },
    mockNames: ["Rahul", "Priya", "Amit", "Sara", "Jai", "Kiran", "Arjun", "Neha"],
    mockTypes: ["Website", "Mobile App", "Store"],
    mockProducts: ["Toy Car", "Puzzle", "Bike", "Doll", "Board Game", "Lego Set"],
    cities: ["Delhi", "Mumbai", "Bengaluru", "Pune"],
    model: { fact: "fact_orders", customer: "dim_customer", product: "dim_product", type: "dim_channel" },
    eli5Title: "The Toy Store Cash Register",
    eli5Desc: "When someone buys a toy, we need to write down what they bought so we don't forget.",
    eli5TableTitle: "The Store's Filing Cabinet",
    eli5TableDesc: "Where we safely store every receipt.",
    tables: {
      oltpCustomers: "Customers Table",
      oltpProducts: "Products Table",
      oltpOrders: "Orders Table",
      oltpPayments: "Payments Table",
      lakeFolder: "raw/ecommerce_orders",
      bronzeSource: "E-Com Source Database",
      dashboardSales: "Total Sales Revenue"
    }
  },
  HOSPITAL: {
    icon: <Stethoscope size={16} />,
    label: "Hospital",
    fields: { customer: "Patient Name", type: "Patient Type", product: "Treatment", price: "Bill Amount (₹)", city: "City" },
    mockNames: ["John Doe", "Jane Smith", "Mary Johnson", "James Brown"],
    mockTypes: ["Outpatient", "Inpatient", "Emergency"],
    mockProducts: ["X-Ray", "Blood Test", "MRI Scan", "Consultation", "Surgery"],
    cities: ["Lucknow", "Kanpur", "Jaipur", "Indore"],
    model: { fact: "fact_treatments", customer: "dim_patient", product: "dim_treatment", type: "dim_patient_type" },
    eli5Title: "The Receptionist Desk",
    eli5Desc: "When a patient comes in, the receptionist logs their treatment so doctors know.",
    eli5TableTitle: "The Medical Records Room",
    eli5TableDesc: "Where patient history is stored safely.",
    tables: {
      oltpCustomers: "Patients Table",
      oltpProducts: "Treatments Table",
      oltpOrders: "Records Table",
      oltpPayments: "Billing Table",
      lakeFolder: "raw/medical_records",
      bronzeSource: "Hospital EHR System",
      dashboardSales: "Total Billing Amount"
    }
  },
  REAL_ESTATE: {
    icon: <Building2 size={16} />,
    label: "Real Estate",
    fields: { customer: "Buyer Name", type: "Zone", product: "Property Type", price: "Value (₹)", city: "City" },
    mockNames: ["Alice", "Bob", "Charlie", "David"],
    mockTypes: ["Residential", "Commercial", "Industrial"],
    mockProducts: ["2BHK Flat", "Villa", "Commercial Plot", "Penthouse"],
    cities: ["Gurugram", "Noida", "Pune", "Chennai"],
    model: { fact: "fact_sales", customer: "dim_buyer", product: "dim_property", type: "dim_zone" },
    eli5Title: "The Real Estate Ledger",
    eli5Desc: "When someone buys a house, the agent records the sale to make it official.",
    eli5TableTitle: "The City Registry",
    eli5TableDesc: "Official record of who owns what property.",
    tables: {
      oltpCustomers: "Buyers Table",
      oltpProducts: "Properties Table",
      oltpOrders: "Transactions Table",
      oltpPayments: "Mortgages Table",
      lakeFolder: "raw/property_sales",
      bronzeSource: "Real Estate CRM",
      dashboardSales: "Total Transaction Volume"
    }
  },
  MANUFACTURING: {
    icon: <Factory size={16} />,
    label: "Manufacturing",
    fields: { customer: "Assembly Line", type: "Category", product: "Component", price: "Defect Cost (₹)", city: "Plant" },
    mockNames: ["Line A", "Line B", "Line C", "Line D"],
    mockTypes: ["Electrical", "Mechanical", "Structural"],
    mockProducts: ["Engine Block", "Transmission", "Chassis", "Electronics"],
    cities: ["Chennai Plant", "Pune Plant", "Sanand Plant", "Hosur Plant"],
    model: { fact: "fact_defects", customer: "dim_line", product: "dim_component", type: "dim_category" },
    eli5Title: "The Factory Logbook",
    eli5Desc: "When a part fails quality check, the inspector logs the defect so it can be fixed.",
    eli5TableTitle: "The QA Database",
    eli5TableDesc: "Historical record of all manufacturing defects.",
    tables: {
      oltpCustomers: "Lines Table",
      oltpProducts: "Components Table",
      oltpOrders: "Defects Table",
      oltpPayments: "Repair Costs Table",
      lakeFolder: "raw/factory_defects",
      bronzeSource: "Factory QA System",
      dashboardSales: "Total Cost of Defects"
    }
  }
};
