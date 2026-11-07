const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

/** Persian/Arabic digits → Latin (for search & matching). */
export function normalizeDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (d) => String(FA.indexOf(d) >= 0 ? FA.indexOf(d) : AR.indexOf(d)));
}

/** Latin digits → Persian digits (for running Persian text, not tire sizes). */
export function toFaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA[Number(d)] ?? d);
}

export function formatFaDate(iso: string): string {
  return new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" }).format(
    new Date(iso),
  );
}

export const availabilityLabel = {
  in_stock: "موجود",
  out_of_stock: "ناموجود",
  inquiry: "موجودی با استعلام",
} as const;

export const materialLabel = { steel: "سیمی", textile: "نخی" } as const;
export const tubeLabel = { tubeless: "تیوبلس", tube_type: "تیوب‌دار" } as const;
