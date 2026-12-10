import "server-only";
import { connectDb, hasDb } from "@/lib/mongodb";
import { Service, ServiceCategory, Industry, FAQ, GalleryImage, Testimonial, HeroSlide, Location, Job } from "@/models";
import { withIndustryImage } from "@/lib/page-images";
import { SERVICES, CATEGORIES, INDUSTRIES, FAQS, HERO, LOCATIONS } from "@/lib/seed-data";

export type ServiceT = (typeof SERVICES)[number] & { _id?: string; imageUrl?: string; imageAlt?: string };
export type IndustryT = (typeof INDUSTRIES)[number] & { _id?: string; imageUrl?: string; imageAlt?: string; imagePosition?: string };

/** Legacy disk uploads (/uploads/...) no longer exist on serverless hosts; show a placeholder instead of a broken image. */
const LEGACY_PLACEHOLDER = "/images/site/building.webp";
const clean = <T,>(x: T): T => JSON.parse(JSON.stringify(x), (_k, v) => (typeof v === "string" && v.startsWith("/uploads/") ? LEGACY_PLACEHOLDER : v));
const sort = { order: 1 as const };

/** Published content for public pages. Falls back to seed content only when no DB is configured (preview mode). */
export async function getCatalogue() {
  if (!hasDb()) return { preview: true, categories: CATEGORIES, services: SERVICES as ServiceT[], industries: (INDUSTRIES as IndustryT[]).map(withIndustryImage) };
  await connectDb();
  const [cats, svcs, inds] = await Promise.all([
    ServiceCategory.find({ published: true }).sort(sort).lean(),
    Service.find({ published: true }).sort(sort).lean(),
    Industry.find({ published: true }).sort(sort).lean(),
  ]);
  const catSlug = new Map(cats.map((c) => [String((c as { _id: unknown })._id), (c as unknown as { slug: string }).slug]));
  const services = clean(svcs).map((s: Record<string, unknown>) => ({ ...s, categorySlug: catSlug.get(String(s.category)) ?? "" }));
  return { preview: false, categories: clean(cats), services: services as unknown as ServiceT[], industries: (clean(inds) as unknown as IndustryT[]).map(withIndustryImage) };
}

export async function getFaqs() {
  if (!hasDb()) return FAQS;
  await connectDb();
  return clean(await FAQ.find({ published: true }).sort(sort).lean()) as typeof FAQS;
}
export async function getGallery() {
  if (!hasDb()) return [] as { _id: string; title: string; caption?: string; category: string; imageUrl: string; imageAlt?: string }[];
  await connectDb();
  return clean(await GalleryImage.find({ published: true, imageUrl: { $exists: true } }).sort(sort).lean()) as never[];
}
export async function getTestimonials() {
  if (!hasDb()) return [] as { _id: string; name: string; company?: string; jobTitle?: string; review: string; rating?: number }[];
  await connectDb();
  return clean(await Testimonial.find({ published: true }).sort(sort).lean()) as never[];
}
export async function getHero() {
  if (!hasDb()) return HERO as unknown as { headline: string; description: string; ctaText: string; desktopUrl?: string; mobileUrl?: string; alt?: string }[];
  await connectDb();
  const slides = clean(await HeroSlide.find({ published: true }).sort(sort).lean());
  return (slides.length ? slides : HERO) as never[];
}
export async function getLocations() {
  if (!hasDb()) return LOCATIONS as { province: string; slug: string; description: string; imageUrl?: string }[];
  await connectDb();
  return clean(await Location.find({ published: true }).sort(sort).lean()) as never[];
}
export async function getJobs() {
  if (!hasDb()) return [] as { _id: string; title: string; province?: string; type?: string; description?: string }[];
  await connectDb();
  return clean(await Job.find({ published: true }).sort(sort).lean()) as never[];
}
