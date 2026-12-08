/** Canada-wide service area. Shared by forms (client) and validation (server). */
export const PROVINCES = ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon"] as const;

/** Agency licence number shown in fine print near the header (PSIC requirement). Set NEXT_PUBLIC_ONTARIO_LICENSE_NUMBER; nothing is shown until it is set. */
export const ONTARIO_LICENSE = (process.env.NEXT_PUBLIC_ONTARIO_LICENSE_NUMBER ?? "").trim();
