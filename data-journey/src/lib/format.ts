export const rupees = (value: number): string =>
  `${value < 0 ? "-" : ""}₹${Math.abs(value).toLocaleString("en-IN")}`;

export const plural = (count: number, singular: string, many = `${singular}s`): string =>
  `${count} ${count === 1 ? singular : many}`;

export const shortDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
