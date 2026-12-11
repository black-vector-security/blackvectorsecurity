import { z } from "zod";

const t = (max: number) => z.string().trim().max(max);
const req = (max: number, min = 1) => z.string().trim().min(min, "Required").max(max);
const consent = z.literal(true, { error: "Consent is required." });
const trap = z.string().max(200).optional(); // honeypot: any value is dropped silently by the handler

import { PROVINCES } from "@/lib/provinces";
export { PROVINCES };

export const contactSchema = z.object({
  name: req(120), company: t(160).optional(), email: z.email().max(200), phone: t(40).optional(),
  province: z.enum(PROVINCES).optional(), inquiryType: req(80), message: req(3000, 10), consent, website: trap,
});

export const careerSchema = z.object({
  name: req(120), email: z.email().max(200), phone: t(40).optional(), province: z.enum(PROVINCES),
  interest: req(120), licenseStatus: req(80), workStatus: req(80), experience: t(2000).optional(), message: t(2000).optional(), resumeId: z.string().regex(/^[a-f0-9]{24}$/).optional(), consent, website: trap,
});

export const proposalSchema = z.object({
  fullName: req(120), jobTitle: t(120).optional(), organization: req(160), email: z.email().max(200), phone: req(40, 7), orgType: req(80),
  industry: req(160), services: z.array(t(140)).min(1, "Select at least one service").max(20), province: z.enum(PROVINCES), city: req(100),
  propertyType: t(120).optional(), sites: t(40).optional(), staffing: t(200).optional(),
  coverage: req(40), startDate: t(40).optional(), duration: t(80).optional(), urgency: t(80).optional(), requirements: t(4000).optional(),
  consent, website: trap,
});

import { ASSIGNMENTS, PROJECT_TYPES, PURPOSES, TIMELINES, SITE_COUNTS } from "@/lib/consulting";
export const consultationSchema = z.object({
  fullName: req(120), jobTitle: t(120).optional(), organization: req(160), email: z.email().max(200), phone: req(40, 7),
  industry: req(160), province: z.enum(PROVINCES), city: req(100),
  assignments: z.array(z.enum(ASSIGNMENTS)).min(1, "Select at least one assignment").max(12),
  projectType: z.enum(PROJECT_TYPES), purpose: z.enum(PURPOSES), timeline: z.enum(TIMELINES), preferredDate: t(40).optional(),
  siteCount: z.enum(SITE_COUNTS), propertyType: t(120).optional(), details: t(4000).optional(),
  consent, website: trap,
});

export const loginSchema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const isObjectId = (s: unknown): s is string => typeof s === "string" && /^[a-f\d]{24}$/i.test(s);

/** Neutralise spreadsheet formula injection in CSV exports. */
export function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export function validatePasswordStrength(p: string) {
  return p.length >= 12 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p);
}
