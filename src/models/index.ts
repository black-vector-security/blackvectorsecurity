import mongoose, { Schema, type Model } from "mongoose";

/* eslint-disable @typescript-eslint/no-explicit-any */
// Deliberately loose typing: Mongoose 9's deep schema inference makes tsc explode on a model file this size.
// Runtime validation is enforced by the schema definitions and by Zod at every API boundary.
type AnyModel = Model<any>;
type Def = Record<string, any>;

function define(name: string, def: Def, indexes: Array<[Record<string, 1 | -1 | "text">, Record<string, unknown>?]> = []): AnyModel {
  if (mongoose.models[name]) return mongoose.models[name] as AnyModel;
  const s = new Schema(def as any, { timestamps: true });
  indexes.forEach(([f, o]) => s.index(f as any, o as any));
  return mongoose.model(name, s as any) as AnyModel;
}

const pub = { published: { type: Boolean, default: false, index: true }, order: { type: Number, default: 0 } };
const img = { imageUrl: { type: String, maxlength: 600 }, imagePublicId: { type: String, maxlength: 300 }, imageAlt: { type: String, maxlength: 300 } };
const seo = { seoTitle: { type: String, maxlength: 70 }, seoDescription: { type: String, maxlength: 170 } };

export const User = define("User", {
  name: { type: String, required: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 200 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["ADMIN", "RECRUITER", "LEARNER"], required: true },
  auditAccess: { type: Boolean, default: false },
  lastActiveAt: { type: Date },
  disabled: { type: Boolean, default: false },
  sessionVersion: { type: Number, default: 0 },
  failedLogins: { type: Number, default: 0 },
  lockedUntil: { type: Date },
});

export const ServiceCategory = define("ServiceCategory", { title: { type: String, required: true, maxlength: 120 }, slug: { type: String, required: true, unique: true }, description: { type: String, maxlength: 600 }, ...pub });

export const Service = define("Service", {
  title: { type: String, required: true, maxlength: 140 }, slug: { type: String, required: true, unique: true },
  category: { type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true, index: true },
  shortDescription: { type: String, maxlength: 400 }, fullDescription: { type: String, maxlength: 6000 },
  benefits: [{ type: String, maxlength: 240 }], relatedIndustries: [{ type: String, maxlength: 120 }],
  icon: { type: String, maxlength: 40 }, featured: { type: Boolean, default: false },
  ...img, ...seo, ...pub,
}, [[{ title: "text", shortDescription: "text" }]]);

export const Industry = define("Industry", {
  title: { type: String, required: true, maxlength: 140 }, slug: { type: String, required: true, unique: true },
  shortDescription: { type: String, maxlength: 400 }, fullDescription: { type: String, maxlength: 6000 },
  typicalNeeds: [{ type: String, maxlength: 240 }], objectives: [{ type: String, maxlength: 240 }],
  relatedServices: [{ type: String, maxlength: 140 }], segment: { type: Boolean, default: false },
  ...img, ...seo, ...pub,
});

export const GalleryImage = define("GalleryImage", {
  title: { type: String, required: true, maxlength: 140 }, caption: { type: String, maxlength: 400 },
  category: { type: String, enum: ["Personnel", "Corporate Security", "Mobile Patrol", "Monitoring & Technology", "Operations", "Events"], required: true },
  featured: { type: Boolean, default: false }, ...img, ...pub,
});

export const Testimonial = define("Testimonial", {
  name: { type: String, required: true, maxlength: 120 }, company: { type: String, maxlength: 140 }, jobTitle: { type: String, maxlength: 120 },
  review: { type: String, required: true, maxlength: 1500 }, rating: { type: Number, min: 1, max: 5 }, ...img, ...pub,
});

export const FAQ = define("FAQ", { category: { type: String, default: "General", maxlength: 80 }, question: { type: String, required: true, maxlength: 300 }, answer: { type: String, required: true, maxlength: 3000 }, ...pub });

const STATUSES = ["New", "Contacted", "Under Review", "Proposal Sent", "Won", "Closed", "Archived"];
export const ProposalRequest = define("ProposalRequest", {
  fullName: String, jobTitle: String, organization: String, email: { type: String, index: true }, phone: String, orgType: String,
  industry: String, services: [String], province: { type: String, index: true }, city: String, propertyType: String, sites: String, staffing: String,
  coverage: String, startDate: String, duration: String, urgency: String, requirements: String, consent: Boolean,
  status: { type: String, enum: STATUSES, default: "New", index: true }, notes: { type: String, maxlength: 4000 },
  emailStatus: { type: String, enum: ["not-configured", "sent", "failed"], default: "not-configured" }, dedupeKey: { type: String, index: true },
}, [[{ createdAt: -1 }]]);

export const ContactInquiry = define("ContactInquiry", {
  name: String, company: String, email: String, phone: String, province: String, inquiryType: String, message: String, consent: Boolean,
  status: { type: String, enum: ["New", "Contacted", "Closed", "Archived"], default: "New", index: true }, notes: String,
  emailStatus: { type: String, enum: ["not-configured", "sent", "failed"], default: "not-configured" },
}, [[{ createdAt: -1 }]]);

export const CareerInquiry = define("CareerInquiry", {
  name: String, email: String, phone: String, province: String, interest: String, licenseStatus: String, workStatus: String, experience: String, message: String, consent: Boolean, resumeId: String,
  status: { type: String, enum: ["New", "Reviewing", "Contacted", "Closed", "Archived"], default: "New", index: true }, notes: String,
}, [[{ createdAt: -1 }]]);

export const Location = define("Location", { province: { type: String, required: true, maxlength: 60 }, slug: { type: String, required: true, unique: true }, description: { type: String, maxlength: 1500 }, ...img, ...pub });
export const Job = define("Job", { title: { type: String, required: true, maxlength: 140 }, province: String, type: String, description: { type: String, maxlength: 5000 }, ...pub });
export const HeroSlide = define("HeroSlide", {
  headline: { type: String, required: true, maxlength: 140 }, description: { type: String, maxlength: 400 }, ctaText: { type: String, maxlength: 60 },
  desktopUrl: String, desktopPublicId: String, mobileUrl: String, mobilePublicId: String, imageAlt: String, ...pub,
});
export const SiteSettings = define("SiteSettings", { key: { type: String, required: true, unique: true }, data: Schema.Types.Mixed });
export const PageContent = define("PageContent", { page: { type: String, required: true, unique: true }, data: Schema.Types.Mixed });
export const SEOSettings = define("SEOSettings", { page: { type: String, required: true, unique: true }, title: String, description: String, ogImage: String, noindex: { type: Boolean, default: false } });
/** Image bytes stored in MongoDB so uploads survive redeploys on read-only/serverless hosts. */
export const ConsultationRequest = define("ConsultationRequest", {
  fullName: String, jobTitle: String, organization: String, email: { type: String, index: true }, phone: String, industry: String, province: { type: String, index: true }, city: String,
  assignments: [String], projectType: String, purpose: String, timeline: String, preferredDate: String, siteCount: String, propertyType: String, details: String, suggestedExpert: String, consent: Boolean,
  status: { type: String, enum: STATUSES, default: "New", index: true }, notes: { type: String, maxlength: 4000 },
  emailStatus: { type: String, enum: ["not-configured", "sent", "failed"], default: "not-configured" }, dedupeKey: { type: String, index: true },
}, [[{ createdAt: -1 }]]);

export const ResumeFile = define("ResumeFile", { encrypted: { type: Boolean, default: false }, originalName: String, mimeType: { type: String, required: true }, size: { type: Number, required: true }, data: { type: Buffer, required: true } });

export const StoredUpload = define("StoredUpload", {
  folder: { type: String, required: true }, filename: { type: String, required: true }, mimeType: { type: String, required: true },
  size: { type: Number, required: true }, data: { type: Buffer, required: true },
}, [[{ folder: 1, filename: 1 }, { unique: true }]]);
export const MediaAsset = define("MediaAsset", {
  url: { type: String, required: true }, publicId: { type: String, required: true, unique: true }, type: String, width: Number, height: Number, bytes: Number, format: String,
  alt: String, usedBy: [{ model: String, id: String }],
});

export const Course = define("Course", {
  title: { type: String, required: true, maxlength: 140 }, description: { type: String, maxlength: 2000 }, category: String, thumbnailUrl: String,
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft", index: true },
  passingScore: { type: Number, default: 70, min: 0, max: 100 }, maxAttempts: { type: Number, default: 3, min: 1, max: 20 },
});
export const CourseModule = define("CourseModule", { course: { type: Schema.Types.ObjectId, ref: "Course", index: true, required: true }, title: { type: String, required: true }, order: { type: Number, default: 0 } });
export const Lesson = define("Lesson", {
  course: { type: Schema.Types.ObjectId, ref: "Course", index: true, required: true }, module: { type: Schema.Types.ObjectId, ref: "CourseModule", index: true },
  title: { type: String, required: true, maxlength: 140 }, content: { type: String, maxlength: 20000 }, resourceUrl: String, videoUrl: String, required: { type: Boolean, default: true }, order: { type: Number, default: 0 },
});
export const Quiz = define("Quiz", {
  course: { type: Schema.Types.ObjectId, ref: "Course", unique: true, required: true },
  questions: [{ prompt: { type: String, required: true, maxlength: 600 }, options: [{ type: String, maxlength: 300 }], correctIndex: { type: Number, required: true } }],
});
export const CourseAssignment = define("CourseAssignment", {
  learner: { type: Schema.Types.ObjectId, ref: "User", required: true }, course: { type: Schema.Types.ObjectId, ref: "Course", required: true }, completedAt: Date,
}, [[{ learner: 1, course: 1 }, { unique: true }]]);
export const LessonProgress = define("LessonProgress", {
  learner: { type: Schema.Types.ObjectId, ref: "User", required: true }, course: { type: Schema.Types.ObjectId, ref: "Course", required: true }, lesson: { type: Schema.Types.ObjectId, ref: "Lesson", required: true }, completedAt: Date,
}, [[{ learner: 1, lesson: 1 }, { unique: true }]]);
export const QuizAttempt = define("QuizAttempt", {
  learner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, course: { type: Schema.Types.ObjectId, ref: "Course", required: true }, score: Number, passed: Boolean,
});
export const TrainingAnnouncement = define("TrainingAnnouncement", { title: { type: String, required: true, maxlength: 140 }, body: { type: String, maxlength: 2000 }, ...pub });
export const AuditLog = define("AuditLog", { actor: { type: Schema.Types.ObjectId, ref: "User" }, action: String, target: String, targetId: String }, [[{ createdAt: -1 }]]);
/** Append-only security activity log. 24-month retention (TTL). Entries are HMAC-signed and sequence-numbered so edits and deletions are detectable. */
const activitySchema = new Schema({
  seq: { type: Number, required: true, unique: true }, action: { type: String, required: true, index: true }, outcome: { type: String, enum: ["success", "failure"], default: "success" },
  actor: String, actorEmail: { type: String, index: true }, actorRole: String, ip: String, target: String, targetId: String, detail: { type: String, maxlength: 500 },
  sig: { type: String, required: true }, createdAt: { type: Date, default: Date.now, index: { expires: 63_072_000 } }, // 730 days
}, { versionKey: false });
for (const op of ["updateOne", "updateMany", "findOneAndUpdate", "replaceOne", "findOneAndReplace", "deleteOne", "deleteMany", "findOneAndDelete"] as const) {
  activitySchema.pre(op as never, function () { throw new Error("Activity log entries are immutable."); });
}
activitySchema.pre("save", function () { if (!this.isNew) throw new Error("Activity log entries are immutable."); });
export const ActivityLog: AnyModel = (mongoose.models.ActivityLog as AnyModel) || (mongoose.model("ActivityLog", activitySchema) as unknown as AnyModel);
export const Counter = define("Counter", { name: { type: String, required: true, unique: true }, seq: { type: Number, default: 0 } });

/** One-time set-password links. Only a SHA-256 hash of the token is stored; rows expire automatically. */
export const PasswordToken = define("PasswordToken", { user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, tokenHash: { type: String, required: true, unique: true }, purpose: { type: String, enum: ["invite", "reset"], required: true }, expiresAt: { type: Date, required: true, index: { expires: 0 } } });

export const RateLimit = define("RateLimit", { key: { type: String, required: true, unique: true }, count: { type: Number, default: 0 }, expiresAt: { type: Date, required: true, index: { expires: 0 } } });
