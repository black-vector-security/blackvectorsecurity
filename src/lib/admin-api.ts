import "server-only";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDb, DbConfigError } from "@/lib/mongodb";
import { AuthError, assertSameOrigin, requireRole, type SessionUser } from "@/lib/auth";
import { RESOURCES, buildSchema, getResource, slugify, type Resource } from "@/lib/admin-resources";
import { csvCell, escapeRegex, isObjectId } from "@/lib/validation";
import { destroyAsset, cloudinaryConfigured } from "@/lib/cloudinary";
import { User } from "@/models";
import { logEvent } from "@/lib/audit";
import { decryptBuffer } from "@/lib/crypto";
import { deleteStoredUpload } from "@/lib/uploads";
import "@/models";

/* eslint-disable @typescript-eslint/no-explicit-any */
const M = (r: Resource) => mongoose.models[r.model] as mongoose.Model<any>;
const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Wraps every admin handler: origin check, DB connect, ADMIN role enforcement, uniform error mapping. */
export async function adminHandler(req: Request, fn: (s: SessionUser) => Promise<NextResponse>, roles: ("ADMIN" | "RECRUITER")[] = ["ADMIN"]) {
  try {
    if (req.method !== "GET") assertSameOrigin(req);
    const s = await requireRole(roles);
    await connectDb();
    return await fn(s);
  } catch (e) {
    if (e instanceof AuthError) return json({ error: e.message }, e.status);
    if (e instanceof DbConfigError) return json({ error: e.message }, 503);
    console.error("[admin]", (e as Error).message);
    return json({ error: "Unexpected server error." }, 500);
  }
}

const imageFields = (r: Resource) => r.fields.filter((f) => f.type === "image");
const col = (name: string) => ({ url: `${name}Url`, id: `${name}PublicId`, alt: `${name}Alt` });

/** Mongo doc -> client shape (image columns folded into { url, publicId, alt }). */
export function toClient(r: Resource, d: any) {
  const o: any = { ...d, id: String(d._id) };
  delete o._id; delete o.__v; delete o.dedupeKey;
  for (const f of imageFields(r)) {
    const c = col(f.name);
    o[f.name] = d[c.url] ? { url: d[c.url], publicId: d[c.id], alt: d[c.alt] ?? d.imageAlt } : null;
    delete o[c.url]; delete o[c.id]; delete o[c.alt];
  }
  for (const f of r.fields) if (f.type === "ref" && d[f.name]) o[f.name] = String(d[f.name]);
  return o;
}

/** Client payload -> Mongo update (and image diff for cleanup). */
function toMongo(r: Resource, data: Record<string, any>) {
  const out: any = { ...data };
  const unset: any = {};
  for (const f of imageFields(r)) {
    if (!(f.name in data)) continue;
    const c = col(f.name), v = data[f.name];
    delete out[f.name];
    if (v) { out[c.url] = v.url; out[c.id] = v.publicId; if (v.alt !== undefined && f.name === "image") out[c.alt] = v.alt; }
    else { unset[c.url] = 1; unset[c.id] = 1; unset[c.alt] = 1; }
  }
  return { set: out, unset };
}

export async function imageInUse(publicId: string, exceptModel: string, exceptId: string) {
  for (const r of RESOURCES) for (const f of imageFields(r)) {
    const found = await M(r).exists({ [col(f.name).id]: publicId, ...(r.model === exceptModel ? { _id: { $ne: exceptId } } : {}) });
    if (found) return true;
  }
  return false;
}
async function cleanupImages(publicIds: string[], model: string, id: string) {
  for (const p of new Set(publicIds.filter(Boolean))) {
    try {
      if (await imageInUse(p, model, id)) continue;
      if (p.startsWith("db/")) await deleteStoredUpload(p);
      else if (cloudinaryConfigured()) { await destroyAsset(p); await mongoose.models.MediaAsset.deleteOne({ publicId: p }); }
    } catch (e) { console.error("[cleanup]", (e as Error).message); }
  }
}

async function audit(s: SessionUser, action: string, r: Resource, id: string) {
  await logEvent({ action: `record.${action}`, actor: s.id, actorEmail: s.email, actorRole: s.role, target: r.key, targetId: id }); // ids only, never content
}

/** Role-based access: recruiters only reach career applications. Admins reach everything. */
export const RECRUITER_RESOURCES = ["career-inquiries"];
export const canUseResource = (s: SessionUser, key: string) => s.role === "ADMIN" || (s.role === "RECRUITER" && RECRUITER_RESOURCES.includes(key));
const reval = (r: Resource) => r.revalidate.forEach((p) => revalidatePath(p));

export function resourceOr404(key: string) {
  const r = getResource(key);
  return r ?? null;
}

export async function refOptions(refKey: string) {
  if (refKey === "learners") {
    const u = await User.find({ role: "LEARNER" }).select("name email").limit(500).lean();
    return (u as any[]).map((x) => ({ id: String(x._id), label: `${x.name} (${x.email})` }));
  }
  const r = getResource(refKey); if (!r) return [];
  const label = r.fields.find((f) => f.table && f.type === "text")?.name ?? "title";
  const docs = await M(r).find().select(label).limit(500).lean();
  return (docs as any[]).map((x) => ({ id: String(x._id), label: String(x[label] ?? x._id) }));
}

/** Human-readable labels for reference columns (category name, learner name, ...). */
async function withRefLabels(r: Resource, rows: any[]) {
  for (const f of r.fields.filter((x) => x.type === "ref" && x.table)) {
    const ids = [...new Set(rows.map((d) => (d[f.name] ? String(d[f.name]) : "")).filter(Boolean))];
    if (!ids.length) continue;
    const labels = new Map<string, string>();
    if (f.ref === "learners") for (const u of (await User.find({ _id: { $in: ids } }).select("name email").lean()) as any[]) labels.set(String(u._id), `${u.name} (${u.email})`);
    else { const tr = getResource(f.ref!); if (tr) { const lf = tr.fields.find((x) => x.table && x.type === "text")?.name ?? "title"; for (const d of (await M(tr).find({ _id: { $in: ids } }).select(lf).lean()) as any[]) labels.set(String(d._id), String(d[lf] ?? "")); } }
    for (const d of rows) d[`${f.name}Label`] = labels.get(String(d[f.name])) ?? "";
  }
  return rows;
}

export async function listResource(r: Resource, url: URL, s?: SessionUser) {
  const q: any = {};
  const sp = url.searchParams;
  const search = (sp.get("q") ?? "").trim().slice(0, 80);
  if (search && r.search.length) q.$or = r.search.map((f) => ({ [f]: { $regex: escapeRegex(search), $options: "i" } }));
  for (const f of r.filters ?? []) {
    const v = sp.get(f.name);
    if (v && f.options.includes(v)) q[f.name] = f.name === "published" ? v === "true" : v;
  }
  const from = sp.get("from"), to = sp.get("to");
  if (r.exportable && (from || to)) {
    q.createdAt = {};
    if (from && !isNaN(Date.parse(from))) q.createdAt.$gte = new Date(from);
    if (to && !isNaN(Date.parse(to))) q.createdAt.$lte = new Date(new Date(to).getTime() + 86_400_000);
  }
  const svc = sp.get("service");
  if (r.key === "proposals" && svc) q.services = String(svc).slice(0, 140);

  if (sp.get("export") === "csv") {
    if (!r.exportable) return json({ error: "Not exportable." }, 400);
    const rows = await M(r).find(q).sort({ createdAt: -1 }).limit(5000).lean();
    const cols = r.fields.map((f) => f.name);
    const csv = [["createdAt", ...cols].join(","), ...(rows as any[]).map((d) => [d.createdAt?.toISOString?.() ?? "", ...cols.map((c) => d[c])].map((v) => csvCell(Array.isArray(v) ? v.join("; ") : v)).join(","))].join("\r\n");
    if (s) await logEvent({ action: "export", actor: s.id, actorEmail: s.email, actorRole: s.role, target: r.key, detail: `${(rows as any[]).length} records, csv` });
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${r.key}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
  }
  const limit = Math.min(Math.max(parseInt(sp.get("limit") ?? "15", 10) || 15, 1), 50);
  const page = Math.max(parseInt(sp.get("page") ?? "1", 10) || 1, 1);
  const [total, rows] = await Promise.all([M(r).countDocuments(q), M(r).find(q).sort(r.sort ?? { createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean()]);
  return json({ items: (await withRefLabels(r, rows as any[])).map((d) => toClient(r, d)), total, page, pages: Math.max(Math.ceil(total / limit), 1) });
}

export async function createResource(r: Resource, s: SessionUser, body: unknown) {
  if (r.noCreate) return json({ error: "Records of this type are created by visitors, not admins." }, 405);
  const parsed = buildSchema(r, false).safeParse(body);
  if (!parsed.success) return json({ error: "Validation failed.", fields: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) }, 422);
  const { set } = toMongo(r, parsed.data);
  if (r.slugFrom) {
    const base = slugify(String(set[r.slugFrom])) || "item";
    let slug = base, n = 1;
    while (await M(r).exists({ slug })) slug = `${base}-${++n}`;
    set.slug = slug;
  }
  try {
    const doc = await M(r).create(set);
    await audit(s, "create", r, String(doc._id)); reval(r);
    return json({ item: toClient(r, doc.toObject()) }, 201);
  } catch (e: any) {
    if (e?.code === 11000) return json({ error: "A record with these unique values already exists." }, 409);
    throw e;
  }
}

export async function updateResource(r: Resource, s: SessionUser, id: string, body: unknown) {
  if (!isObjectId(id)) return json({ error: "Invalid id." }, 400);
  const parsed = buildSchema(r, true).safeParse(body);
  if (!parsed.success) return json({ error: "Validation failed.", fields: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) }, 422);
  const before = await M(r).findById(id).lean() as any;
  if (!before) return json({ error: "Not found." }, 404);
  const { set, unset } = toMongo(r, parsed.data);
  const op: any = {}; if (Object.keys(set).length) op.$set = set; if (Object.keys(unset).length) op.$unset = unset;
  const after = await M(r).findByIdAndUpdate(id, op, { returnDocument: "after", runValidators: true }).lean() as any;
  const replaced = imageFields(r).map((f) => ({ o: before[col(f.name).id], n: after?.[col(f.name).id] })).filter((x) => x.o && x.o !== x.n).map((x) => x.o as string);
  await cleanupImages(replaced, r.model, id);
  await audit(s, "update", r, id); reval(r);
  return json({ item: toClient(r, after) });
}

export async function deleteResource(r: Resource, s: SessionUser, id: string) {
  if (!isObjectId(id)) return json({ error: "Invalid id." }, 400);
  for (const d of r.dependents ?? []) {
    const n = await mongoose.models[d.model].countDocuments({ [d.field]: id });
    if (n > 0) return json({ error: `Cannot delete: ${n} ${d.label} still reference this record. Reassign or remove them first.` }, 409);
  }
  const doc = await M(r).findByIdAndDelete(id).lean() as any;
  if (!doc) return json({ error: "Not found." }, 404);
  if (r.key === "courses") { for (const m of ["CourseModule", "Quiz", "LessonProgress", "QuizAttempt"]) await mongoose.models[m].deleteMany({ course: id }); }
  await cleanupImages(imageFields(r).map((f) => doc[col(f.name).id]), r.model, id);
  await audit(s, "delete", r, id); reval(r);
  return json({ ok: true });
}

export async function getOne(r: Resource, id: string) {
  if (!isObjectId(id)) return json({ error: "Invalid id." }, 400);
  const d = await M(r).findById(id).lean();
  return d ? json({ item: toClient(r, d) }) : json({ error: "Not found." }, 404);
}
