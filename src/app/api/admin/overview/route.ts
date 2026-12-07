/* eslint-disable @typescript-eslint/no-explicit-any -- lean() documents are untyped; inputs are Zod-validated */
import { NextResponse } from "next/server";
import { adminHandler } from "@/lib/admin-api";
import { CareerInquiry, ContactInquiry, Course, GalleryImage, ProposalRequest, Service, User } from "@/models";

export const runtime = "nodejs";

/** Real database counts only — nothing fabricated. */
export const GET = (req: Request) =>
  adminHandler(req, async () => {
    const since = new Date(Date.now() - 30 * 86_400_000);
    const [proposals, contacts, careers, services, gallery, learners, courses, byStatus, daily] = await Promise.all([
      ProposalRequest.countDocuments(), ContactInquiry.countDocuments(), CareerInquiry.countDocuments(), Service.countDocuments(), GalleryImage.countDocuments(),
      User.countDocuments({ role: "LEARNER" }), Course.countDocuments(),
      ProposalRequest.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
      ProposalRequest.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, n: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    ]);
    const [newP, newC, newCa] = await Promise.all([ProposalRequest.countDocuments({ status: "New" }), ContactInquiry.countDocuments({ status: "New" }), CareerInquiry.countDocuments({ status: "New" })]);
    return NextResponse.json({ counts: { proposals, contacts, careers, services, gallery, learners, courses }, fresh: { proposals: newP, contacts: newC, careers: newCa },
      byStatus: byStatus.map((x: any) => ({ status: x._id, count: x.n })), daily: daily.map((x: any) => ({ day: x._id, count: x.n })) }, { headers: { "Cache-Control": "no-store" } });
  });
