/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

// In-memory cookie jar standing in for next/headers during tests.
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => void jar.set(k, v), delete: (k: string) => void jar.delete(k) }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

let mem: MongoMemoryServer;
let M: typeof import("@/models");
let auth: typeof import("@/lib/auth");
let api: typeof import("@/lib/admin-api");
let lms: typeof import("@/lib/lms");
let content: typeof import("@/lib/content");

const PW = "GoodPassw0rdHere";
const req = (url: string, body?: unknown, method = "POST") => new Request(`http://localhost${url}`, { method, headers: { host: "localhost", "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 250)}` }, body: body ? JSON.stringify(body) : undefined });

beforeAll(async () => {
  mem = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mem.getUri("bv_test");
  process.env.AUTH_SECRET = "test-secret-test-secret-test-secret-123";
  delete process.env.SMTP_HOST;
  M = await import("@/models"); auth = await import("@/lib/auth"); api = await import("@/lib/admin-api"); lms = await import("@/lib/lms"); content = await import("@/lib/content");
  await (await import("@/lib/mongodb")).connectDb();
});
afterAll(async () => { await mongoose.disconnect(); await mem.stop(); });
beforeEach(async () => { jar.clear(); await mongoose.connection.dropDatabase(); await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes())); });

const mkUser = async (email: string, role: "ADMIN" | "LEARNER") => (await M.User.create({ name: email, email, role, passwordHash: await auth.hashPassword(PW) })) as any;

describe("authentication and roles", () => {
  it("rejects bad passwords and wrong-scope logins with a generic message", async () => {
    await mkUser("learner@x.co", "LEARNER");
    expect(await auth.login("learner@x.co", "wrong", "LEARNER")).toEqual({ ok: false, error: "Invalid email or password." });
    expect(await auth.login("learner@x.co", PW, "ADMIN")).toEqual({ ok: false, error: "Invalid email or password." });
    expect(await auth.login("ghost@x.co", PW, "ADMIN")).toEqual({ ok: false, error: "Invalid email or password." });
  });
  it("issues a session, re-checks the DB each time, and revokes on disable / password change", async () => {
    const u = await mkUser("a@x.co", "ADMIN");
    expect((await auth.login("A@X.co", PW, "ADMIN")).ok).toBe(true);
    expect((await auth.getSession())?.role).toBe("ADMIN");
    await M.User.updateOne({ _id: u._id }, { $inc: { sessionVersion: 1 } });
    expect(await auth.getSession()).toBeNull();
    await auth.login("a@x.co", PW, "ADMIN");
    await M.User.updateOne({ _id: u._id }, { disabled: true });
    expect(await auth.getSession()).toBeNull();
  });
  it("locks the account after repeated failures", async () => {
    await mkUser("lock@x.co", "ADMIN");
    for (let i = 0; i < 5; i++) await auth.login("lock@x.co", "bad", "ADMIN");
    const r = await auth.login("lock@x.co", PW, "ADMIN");
    expect(r.ok).toBe(false);
  });
  it("stores only a bcrypt hash", async () => {
    const u = await M.User.findById((await mkUser("h@x.co", "ADMIN"))._id).select("+passwordHash").lean() as any;
    expect(u.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(u.passwordHash).not.toContain(PW);
  });
  it("adminHandler: 401 anonymous, 403 learner, 200 admin", async () => {
    const run = () => api.adminHandler(req("/api/admin/x", undefined, "GET"), async () => new Response("{}") as any);
    expect((await run()).status).toBe(401);
    await mkUser("l@x.co", "LEARNER"); await auth.login("l@x.co", PW, "LEARNER");
    expect((await run()).status).toBe(403);
    jar.clear(); await mkUser("ad@x.co", "ADMIN"); await auth.login("ad@x.co", PW, "ADMIN");
    expect((await run()).status).toBe(200);
  });
  it("rejects cross-origin mutations", async () => {
    await mkUser("co@x.co", "ADMIN"); await auth.login("co@x.co", PW, "ADMIN");
    const bad = new Request("http://localhost/api/admin/x", { method: "POST", headers: { host: "localhost", origin: "https://evil.example" } });
    expect((await api.adminHandler(bad, async () => new Response("{}") as any)).status).toBe(403);
  });
});

describe("public forms", () => {
  const valid = { name: "Jo", email: "jo@x.co", inquiryType: "General inquiry", message: "Hello there, need info", consent: true };
  it("persists a valid contact submission and confirms only after saving", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const r = await POST(req("/api/contact", valid));
    expect(r.status).toBe(200);
    expect(await M.ContactInquiry.countDocuments()).toBe(1);
    expect(((await M.ContactInquiry.findOne().lean()) as any).emailStatus).toBe("not-configured");
  });
  it("422 on invalid input, drops honeypot bots silently", async () => {
    const { POST } = await import("@/app/api/contact/route");
    expect((await POST(req("/api/contact", { ...valid, consent: false }))).status).toBe(422);
    expect((await POST(req("/api/contact", { ...valid, website: "http://spam" }))).status).toBe(200);
    expect(await M.ContactInquiry.countDocuments()).toBe(0);
  });
  it("rate-limits repeated submissions from one client", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const mk = () => new Request("http://localhost/api/contact", { method: "POST", headers: { host: "localhost", "x-forwarded-for": "9.9.9.9" }, body: JSON.stringify(valid) });
    const codes: number[] = []; for (let i = 0; i < 7; i++) codes.push((await POST(mk())).status);
    expect(codes.slice(0, 5).every((c) => c === 200)).toBe(true);
    expect(codes.slice(5).every((c) => c === 429)).toBe(true);
  });
  it("prevents duplicate proposal submissions", async () => {
    const { POST } = await import("@/app/api/proposals/route");
    const body = { fullName: "A B", organization: "Org", email: "a@b.co", phone: "5551234567", orgType: "Corporation", industry: "Retail", services: ["Mobile Patrol"], province: "Ontario", city: "Toronto", coverage: "24 hours", consent: true };
    await POST(req("/api/proposals", body)); const second = await POST(req("/api/proposals", body));
    expect((await second.json()).duplicate).toBe(true);
    expect(await M.ProposalRequest.countDocuments()).toBe(1);
  });
  it("rejects oversized and cross-origin submissions", async () => {
    const { POST } = await import("@/app/api/contact/route");
    expect((await POST(new Request("http://localhost/api/contact", { method: "POST", headers: { host: "localhost" }, body: "x".repeat(30_000) }))).status).toBe(413);
    expect((await POST(new Request("http://localhost/api/contact", { method: "POST", headers: { host: "localhost", origin: "https://evil.example" }, body: JSON.stringify(valid) }))).status).toBe(403);
  });
});

describe("admin CRUD and publish visibility", () => {
  const S = (async () => ({ id: "000000000000000000000001", name: "t", email: "t", role: "ADMIN" as const, auditAccess: false }));
  it("creates, publishes, hides and deletes a service; protects category relations", async () => {
    const s = await S();
    const cat = await (await api.createResource(api.resourceOr404("service-categories")!, s, { title: "Cat One", published: true })).json();
    const svcR = api.resourceOr404("services")!;
    const created = await (await api.createResource(svcR, s, { title: "Test Service", category: cat.item.id, published: false, shortDescription: "x" })).json();
    expect(created.item.slug).toBe("test-service");
    expect((await content.getCatalogue()).services.length).toBe(0); // draft invisible
    await api.updateResource(svcR, s, created.item.id, { published: true });
    expect((await content.getCatalogue()).services.map((x) => x.slug)).toContain("test-service");
    const blocked = await api.deleteResource(api.resourceOr404("service-categories")!, s, cat.item.id);
    expect(blocked.status).toBe(409);
    await api.updateResource(svcR, s, created.item.id, { published: false });
    expect((await content.getCatalogue()).services.length).toBe(0);
    expect((await api.deleteResource(svcR, s, created.item.id)).status).toBe(200);
    expect((await api.deleteResource(api.resourceOr404("service-categories")!, s, cat.item.id)).status).toBe(200);
  });
  it("keeps slugs unique and rejects mass-assignment / invalid ids", async () => {
    const s = await S(); const r = api.resourceOr404("industries")!;
    const a = await (await api.createResource(r, s, { title: "Same" })).json(); const b = await (await api.createResource(r, s, { title: "Same" })).json();
    expect(a.item.slug).not.toBe(b.item.slug);
    expect((await api.updateResource(r, s, a.item.id, { slug: "hijack" })).status).toBe(422);
    expect((await api.updateResource(r, s, "not-an-id", { title: "x" })).status).toBe(400);
  });
  it("FAQ, testimonial and gallery CRUD with visibility rules", async () => {
    const s = await S();
    const faq = await (await api.createResource(api.resourceOr404("faqs")!, s, { question: "Q?", answer: "A.", published: true })).json();
    expect((await content.getFaqs()).some((f: any) => f.question === "Q?")).toBe(true);
    await api.updateResource(api.resourceOr404("faqs")!, s, faq.item.id, { published: false });
    expect((await content.getFaqs()).some((f: any) => f.question === "Q?")).toBe(false);
    const t = await (await api.createResource(api.resourceOr404("testimonials")!, s, { name: "N", review: "Great", published: false })).json();
    expect((await content.getTestimonials()).length).toBe(0);
    await api.updateResource(api.resourceOr404("testimonials")!, s, t.item.id, { published: true });
    expect((await content.getTestimonials()).length).toBe(1);
    const img = { url: "https://res.cloudinary.com/demo/image/upload/a.jpg", publicId: "blackvector/gallery/a", alt: "Alt" };
    const g = await (await api.createResource(api.resourceOr404("gallery")!, s, { title: "G", category: "Events", published: true, image: img })).json();
    expect((await content.getGallery()).length).toBe(1);
    expect(g.item.image.url).toBe(img.url);
    expect((await api.deleteResource(api.resourceOr404("gallery")!, s, g.item.id)).status).toBe(200);
  });
  it("lead status/notes update; contact data is read-only; CSV export is formula-safe", async () => {
    const s = await S(); const r = api.resourceOr404("proposals")!;
    const p = await M.ProposalRequest.create({ fullName: "=HYPERLINK(\"x\")", organization: "O", email: "e@x.co", services: ["A"], status: "New" }) as any;
    expect((await api.updateResource(r, s, String(p._id), { status: "Contacted", notes: "called" })).status).toBe(200);
    expect((await api.updateResource(r, s, String(p._id), { status: "Nope" })).status).toBe(422);
    expect((await api.updateResource(r, s, String(p._id), { email: "evil@x.co" })).status).toBe(422);
    const csv = await (await api.listResource(r, new URL("http://localhost/x?export=csv"))).text();
    expect(csv).toContain(`"'=HYPERLINK`);
    expect(await (await api.createResource(r, s, {})).status).toBe(405);
  });
  it("search input is regex-escaped and filters are allow-listed", async () => {
    const s = await S(); const r = api.resourceOr404("faqs")!;
    await api.createResource(r, s, { question: "Plain", answer: "a", published: true });
    const res = await api.listResource(r, new URL("http://localhost/x?q=.*&published=banana"));
    expect((await res.json()).total).toBe(0);
  });
  it("rejects non-Cloudinary or out-of-folder image references", async () => {
    const s = await S();
    const bad = await api.createResource(api.resourceOr404("gallery")!, s, { title: "x", category: "Events", image: { url: "https://evil.example/x.jpg", publicId: "blackvector/gallery/x" } });
    expect(bad.status).toBe(422);
  });
});

describe("LMS: assignments, progress, quiz, isolation", () => {
  async function setup() {
    const A = await mkUser("a@lms.co", "LEARNER"), B = await mkUser("b@lms.co", "LEARNER");
    const course = await M.Course.create({ title: "C", status: "published", passingScore: 50, maxAttempts: 2 }) as any;
    const l1 = await M.Lesson.create({ course: course._id, title: "L1", order: 1 }) as any, l2 = await M.Lesson.create({ course: course._id, title: "L2", order: 2 }) as any;
    await M.Quiz.create({ course: course._id, questions: [{ prompt: "1", options: ["a", "b"], correctIndex: 0 }, { prompt: "2", options: ["a", "b"], correctIndex: 1 }] });
    await M.CourseAssignment.create({ learner: A._id, course: course._id });
    return { A: String(A._id), B: String(B._id), course: String(course._id), l1: String(l1._id), l2: String(l2._id) };
  }
  it("never sends answer keys; unassigned learners and draft courses are inaccessible", async () => {
    const t = await setup();
    const mine = await lms.courseForLearner(t.A, t.course);
    expect(JSON.stringify(mine)).not.toContain("correctIndex");
    expect(mine?.quiz?.questions.length).toBe(2);
    expect(await lms.courseForLearner(t.B, t.course)).toBeNull();
    await M.Course.updateOne({ _id: t.course }, { status: "draft" });
    expect(await lms.courseForLearner(t.A, t.course)).toBeNull();
    expect((await lms.learnerDashboard(t.A)).courses.length).toBe(0);
  });
  it("blocks cross-user lesson progress and quiz attempts", async () => {
    const t = await setup();
    expect((await lms.markLessonComplete(t.B, t.l1) as any).status).toBe(404);
    expect((await lms.gradeQuiz(t.B, t.course, [0, 1]) as any).status).toBe(404);
    expect(await M.LessonProgress.countDocuments()).toBe(0);
  });
  it("records lesson progress without duplicates", async () => {
    const t = await setup();
    await lms.markLessonComplete(t.A, t.l1); await lms.markLessonComplete(t.A, t.l1);
    expect(await M.LessonProgress.countDocuments({ learner: t.A })).toBe(1);
  });
  it("grades server-side, enforces attempts, and completes only when lessons are done AND quiz passed", async () => {
    const t = await setup();
    const fail = await lms.gradeQuiz(t.A, t.course, [1, 0]) as any;
    expect(fail).toMatchObject({ score: 0, passed: false, attemptsLeft: 1, complete: false });
    const pass = await lms.gradeQuiz(t.A, t.course, [0, 1]) as any;
    expect(pass).toMatchObject({ score: 100, passed: true, attemptsLeft: 0, complete: false }); // lessons not done yet
    expect((await lms.gradeQuiz(t.A, t.course, [0, 1]) as any).status).toBe(403); // no attempts left
    await lms.markLessonComplete(t.A, t.l1);
    const last = await lms.markLessonComplete(t.A, t.l2) as any;
    expect(last.complete).toBe(true);
    expect(((await M.CourseAssignment.findOne({ learner: t.A }).lean()) as any).completedAt).toBeTruthy();
  });
  it("assignment uniqueness is enforced by the database", async () => {
    const t = await setup();
    await expect(M.CourseAssignment.create({ learner: t.A, course: t.course })).rejects.toThrow();
  });
});

describe("MongoDB image uploads", () => {
  const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
  const form = (file: Blob, name: string, folder: string) => { const fd = new FormData(); fd.append("file", file, name); fd.append("folder", folder); return new Request("http://localhost/api/upload", { method: "POST", headers: { host: "localhost" }, body: fd }); };
  const png = () => new Blob([PNG], { type: "image/png" });

  it("requires admin, validates folder/type/content, then serves the bytes back", async () => {
    const up = await import("@/app/api/upload/route"); const get = await import("@/app/api/uploads/[folder]/[filename]/route");
    expect((await up.POST(form(png(), "a.png", "gallery"))).status).toBe(401);
    await mkUser("up@x.co", "ADMIN"); await auth.login("up@x.co", PW, "ADMIN");
    expect((await up.POST(form(png(), "a.png", "../etc"))).status).toBe(400);
    expect((await up.POST(form(new Blob(["<script>"], { type: "image/png" }), "a.png", "gallery"))).status).toBe(415);
    expect((await up.POST(form(new Blob([PNG], { type: "text/html" }), "a.png", "gallery"))).status).toBe(415);
    const ok = await up.POST(form(png(), "a.png", "gallery")); expect(ok.status).toBe(201);
    const j = await ok.json(); expect(j.url).toMatch(/^\/api\/uploads\/gallery\/\d+-[0-9a-f]{12}\.png$/);
    const res = await get.GET(new Request("http://localhost" + j.url), { params: Promise.resolve({ folder: "gallery", filename: j.filename }) });
    expect(res.status).toBe(200); expect(res.headers.get("content-type")).toBe("image/png"); expect(res.headers.get("cache-control")).toContain("immutable");
    expect(Buffer.from(await res.arrayBuffer()).equals(PNG)).toBe(true);
    expect((await get.GET(new Request("http://localhost/x"), { params: Promise.resolve({ folder: "gallery", filename: "..%2Fx" }) })).status).toBe(404);
  });

  it("deletes stored bytes when the image is replaced on a record", async () => {
    const up = await import("@/app/api/upload/route");
    await mkUser("up2@x.co", "ADMIN"); await auth.login("up2@x.co", PW, "ADMIN");
    const a = await (await up.POST(form(png(), "a.png", "gallery"))).json(); const b = await (await up.POST(form(png(), "b.png", "gallery"))).json();
    const r = (await import("@/lib/admin-resources")).getResource("gallery")!; const s = (await auth.getSession())!;
    const created = await (await api.createResource(r, s, { title: "T", category: "Operations", image: { url: a.url, publicId: a.publicId }, published: true })).json();
    expect(await M.StoredUpload.countDocuments({ filename: a.filename })).toBe(1);
    await api.updateResource(r, s, created.item.id, { image: { url: b.url, publicId: b.publicId } });
    expect(await M.StoredUpload.countDocuments({ filename: a.filename })).toBe(0);
    expect(await M.StoredUpload.countDocuments({ filename: b.filename })).toBe(1);
  });
});
