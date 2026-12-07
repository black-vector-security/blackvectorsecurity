/* Idempotent seed. Inserts missing records only ($setOnInsert), never overwrites admin edits, never creates leads/reviews/users. */
import mongoose from "mongoose";
import { CATEGORIES, SERVICES, INDUSTRIES, FAQS, HERO, LOCATIONS, COURSES } from "../src/lib/seed-data";
import { ServiceCategory, Service, Industry, FAQ, HeroSlide, Location, Course } from "../src/models";
import { slugify } from "../src/lib/validation";

try { process.loadEnvFile(".env.local"); } catch { /* env may come from the shell */ }

const PUB = process.argv.includes("--publish");
async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  await mongoose.connect(process.env.MONGODB_URI);
  const up = (m: typeof Service, filter: object, doc: object) => m.updateOne(filter, { $setOnInsert: doc }, { upsert: true });

  for (const c of CATEGORIES) await up(ServiceCategory, { slug: c.slug }, c);
  const cats = await ServiceCategory.find().lean();
  const catId = new Map(cats.map((c: { slug: string; _id: unknown }) => [c.slug, c._id]));
  // Seeded content is published=false: the client must confirm claims before anything goes live.
  for (const s of SERVICES) { const { categorySlug, ...rest } = s; await up(Service, { slug: s.slug }, { ...rest, category: catId.get(categorySlug), published: PUB }); }
  for (const i of INDUSTRIES) await up(Industry, { slug: i.slug }, { ...i, published: PUB });
  for (const f of FAQS) await up(FAQ, { question: f.question }, { ...f, published: PUB });
  for (const h of HERO) await up(HeroSlide, { headline: h.headline }, { headline: h.headline, description: h.description, ctaText: h.ctaText, imageAlt: h.alt, order: h.order, published: PUB });
  for (const l of LOCATIONS) await up(Location, { slug: l.slug }, { ...l, published: PUB });
  for (const [k, t] of COURSES.entries()) await up(Course, { title: t }, { title: t, status: "draft", description: "", category: "General", order: k });

  console.log(`Seed complete. Seeded content is ${PUB ? "PUBLISHED (--publish)" : "UNPUBLISHED: review in /admin and publish once the client confirms the claims, or re-run with --publish"}.`);
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
void slugify;
