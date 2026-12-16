import { describe, expect, it } from "vitest";
import { careerSchema, contactSchema, csvCell, escapeRegex, isObjectId, proposalSchema, slugify } from "@/lib/validation";
import { RESOURCES, buildSchema, getResource } from "@/lib/admin-resources";
import { validatePasswordStrength } from "@/lib/validation";

const proposal = { fullName: "A B", organization: "Org", email: "a@b.co", phone: "5551234567", orgType: "Corporation", industry: "Retail", services: ["Mobile Patrol"], province: "Ontario", city: "Toronto", coverage: "24 hours", consent: true };

describe("form validation", () => {
  it("accepts a valid proposal and rejects missing consent / services / province", () => {
    expect(proposalSchema.safeParse(proposal).success).toBe(true);
    expect(proposalSchema.safeParse({ ...proposal, consent: false }).success).toBe(false);
    expect(proposalSchema.safeParse({ ...proposal, services: [] }).success).toBe(false);
    expect(proposalSchema.safeParse({ ...proposal, province: "Atlantis" }).success).toBe(false);
  });
  it("enforces length limits and email format", () => {
    expect(contactSchema.safeParse({ name: "x", email: "nope", inquiryType: "General inquiry", message: "hello there friend", consent: true }).success).toBe(false);
    expect(contactSchema.safeParse({ name: "x", email: "a@b.co", inquiryType: "General inquiry", message: "y".repeat(3001), consent: true }).success).toBe(false);
  });
  it("career form requires province and consent", () => {
    const ok = { name: "A", email: "a@b.co", province: "Alberta", interest: "Mobile patrol", licenseStatus: "Currently licensed", workStatus: "Permanent resident", consent: true };
    expect(careerSchema.safeParse(ok).success).toBe(true);
    expect(careerSchema.safeParse({ ...ok, consent: false }).success).toBe(false);
  });
});

describe("security helpers", () => {
  it("neutralises CSV formula injection", () => {
    for (const v of ["=1+1", "+cmd", "-2", "@SUM(A1)"]) expect(csvCell(v).startsWith(`"'`)).toBe(true);
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });
  it("escapes regex input and validates ObjectIds", () => {
    expect(new RegExp(escapeRegex("a.*(b")).test("a.*(b")).toBe(true);
    expect(isObjectId("507f1f77bcf86cd799439011")).toBe(true);
    expect(isObjectId({ $ne: null })).toBe(false);
    expect(isObjectId("nope")).toBe(false);
  });
  it("slugifies", () => expect(slugify("CCTV & Surveillance System Installation")).toBe("cctv-surveillance-system-installation"));
  it("password strength", () => {
    expect(validatePasswordStrength("short1A")).toBe(false);
    expect(validatePasswordStrength("alllowercase1234")).toBe(false);
    expect(validatePasswordStrength("GoodPassw0rdHere")).toBe(true);
  });
});

describe("admin schema builder", () => {
  it("rejects unknown (mass-assignment) fields and read-only fields", () => {
    const s = buildSchema(getResource("services")!, true);
    expect(s.safeParse({ title: "x", role: "ADMIN" }).success).toBe(false);
    expect(buildSchema(getResource("proposals")!, true).safeParse({ fullName: "tamper" }).success).toBe(false);
    expect(buildSchema(getResource("proposals")!, true).safeParse({ status: "Won", notes: "ok" }).success).toBe(true);
    expect(buildSchema(getResource("proposals")!, true).safeParse({ status: "Hacked" }).success).toBe(false);
  });
  it("only allows Cloudinary images inside the allowed folder", () => {
    const s = buildSchema(getResource("gallery")!, false);
    const base = { title: "t", category: "Events", published: false };
    expect(s.safeParse({ ...base, image: { url: "https://evil.example/x.jpg", publicId: "blackvector/gallery/x" } }).success).toBe(false);
    expect(s.safeParse({ ...base, image: { url: "https://res.cloudinary.com/demo/x.jpg", publicId: "other/x" } }).success).toBe(false);
    expect(s.safeParse({ ...base, image: { url: "https://res.cloudinary.com/demo/x.jpg", publicId: "blackvector/gallery/x" } }).success).toBe(true);
  });
  it("validates quiz structure", () => {
    const s = buildSchema(getResource("quizzes")!, false);
    expect(s.safeParse({ course: "507f1f77bcf86cd799439011", questions: [{ prompt: "Q", options: ["a", "b"], correctIndex: 1 }] }).success).toBe(true);
    expect(s.safeParse({ course: "507f1f77bcf86cd799439011", questions: [{ prompt: "Q", options: ["a", "b"], correctIndex: 5 }] }).success).toBe(false);
  });
  it("every resource has unique keys", () => expect(new Set(RESOURCES.map((r) => r.key)).size).toBe(RESOURCES.length));
});
