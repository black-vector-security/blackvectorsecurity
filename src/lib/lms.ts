import "server-only";
import { Course, CourseAssignment, CourseModule, Lesson, LessonProgress, Quiz, QuizAttempt, TrainingAnnouncement } from "@/models";
import { isObjectId } from "@/lib/validation";

/* eslint-disable @typescript-eslint/no-explicit-any */
const id = (x: any) => String(x);

/** Returns the assignment only if the learner is assigned AND the course is published. Core per-record ownership check. */
async function assertAccess(learnerId: string, courseId: string) {
  if (!isObjectId(courseId)) return null;
  const [a, c] = await Promise.all([CourseAssignment.findOne({ learner: learnerId, course: courseId }).lean(), Course.findOne({ _id: courseId, status: "published" }).lean()]);
  return a && c ? { assignment: a as any, course: c as any } : null;
}

async function progressFor(learnerId: string, courseId: string) {
  const [lessons, done, quiz, attempts] = await Promise.all([
    Lesson.find({ course: courseId }).select("required").lean(), LessonProgress.find({ learner: learnerId, course: courseId }).lean(),
    Quiz.findOne({ course: courseId }).select("questions").lean(), QuizAttempt.find({ learner: learnerId, course: courseId }).sort({ createdAt: 1 }).lean(),
  ]);
  const doneIds = new Set((done as any[]).map((d) => id(d.lesson)));
  const required = (lessons as any[]).filter((l) => l.required !== false);
  const requiredDone = required.filter((l) => doneIds.has(id(l._id))).length;
  const hasQuiz = !!(quiz as any)?.questions?.length;
  const passed = (attempts as any[]).some((a) => a.passed);
  const best = (attempts as any[]).reduce((m, a) => Math.max(m, a.score ?? 0), 0);
  const total = required.length + (hasQuiz ? 1 : 0);
  const completedUnits = requiredDone + (hasQuiz && passed ? 1 : 0);
  return { doneIds, requiredTotal: required.length, requiredDone, hasQuiz, passed, best, attempts: (attempts as any[]).length, percent: total ? Math.round((completedUnits / total) * 100) : 0, complete: total > 0 && completedUnits === total };
}

async function recompute(learnerId: string, courseId: string) {
  const p = await progressFor(learnerId, courseId);
  await CourseAssignment.updateOne({ learner: learnerId, course: courseId }, p.complete ? { $set: { completedAt: new Date() } } : { $unset: { completedAt: 1 } });
  return p;
}

export async function learnerDashboard(learnerId: string) {
  const assigns = (await CourseAssignment.find({ learner: learnerId }).lean()) as any[];
  const courses = (await Course.find({ _id: { $in: assigns.map((a) => a.course) }, status: "published" }).lean()) as any[];
  const rows = await Promise.all(courses.map(async (c) => {
    const p = await progressFor(learnerId, id(c._id));
    const a = assigns.find((x) => id(x.course) === id(c._id));
    return { id: id(c._id), title: c.title, description: c.description, category: c.category, percent: p.percent, status: a?.completedAt ? "completed" : p.percent > 0 ? "in-progress" : "assigned", completedAt: a?.completedAt ?? null };
  }));
  const announcements = (await TrainingAnnouncement.find({ published: true }).sort({ createdAt: -1 }).limit(5).lean()) as any[];
  return { courses: rows, announcements: announcements.map((a) => ({ id: id(a._id), title: a.title, body: a.body })) };
}

export async function courseForLearner(learnerId: string, courseId: string) {
  const acc = await assertAccess(learnerId, courseId);
  if (!acc) return null;
  const [mods, lessons, quiz, p] = await Promise.all([CourseModule.find({ course: courseId }).sort({ order: 1 }).lean(), Lesson.find({ course: courseId }).sort({ order: 1 }).lean(), Quiz.findOne({ course: courseId }).lean(), progressFor(learnerId, courseId)]);
  const q = quiz as any;
  return {
    course: { id: courseId, title: acc.course.title, description: acc.course.description, passingScore: acc.course.passingScore, maxAttempts: acc.course.maxAttempts },
    modules: (mods as any[]).map((m) => ({ id: id(m._id), title: m.title })),
    lessons: (lessons as any[]).map((l) => ({ id: id(l._id), moduleId: l.module ? id(l.module) : null, title: l.title, content: l.content, videoUrl: l.videoUrl, resourceUrl: l.resourceUrl, required: l.required !== false, done: p.doneIds.has(id(l._id)) })),
    // answer keys are deliberately stripped here
    quiz: q?.questions?.length ? { questions: q.questions.map((x: any) => ({ prompt: x.prompt, options: x.options })) } : null,
    progress: { percent: p.percent, passed: p.passed, best: p.best, attemptsUsed: p.attempts, complete: p.complete },
  };
}

export async function markLessonComplete(learnerId: string, lessonId: string) {
  if (!isObjectId(lessonId)) return { error: "Invalid lesson.", status: 400 as const };
  const lesson = (await Lesson.findById(lessonId).lean()) as any;
  if (!lesson || !(await assertAccess(learnerId, id(lesson.course)))) return { error: "Not found.", status: 404 as const };
  await LessonProgress.updateOne({ learner: learnerId, lesson: lessonId }, { $setOnInsert: { learner: learnerId, lesson: lessonId, course: lesson.course, completedAt: new Date() } }, { upsert: true });
  const p = await recompute(learnerId, id(lesson.course));
  return { ok: true as const, percent: p.percent, complete: p.complete };
}

export async function gradeQuiz(learnerId: string, courseId: string, answers: number[]) {
  const acc = await assertAccess(learnerId, courseId);
  if (!acc) return { error: "Not found.", status: 404 as const };
  const quiz = (await Quiz.findOne({ course: courseId }).lean()) as any;
  if (!quiz?.questions?.length) return { error: "This course has no quiz.", status: 400 as const };
  if (answers.length !== quiz.questions.length) return { error: "Answer every question.", status: 422 as const };
  const used = await QuizAttempt.countDocuments({ learner: learnerId, course: courseId });
  if (used >= (acc.course.maxAttempts ?? 3)) return { error: "No attempts remaining.", status: 403 as const };
  const correct = quiz.questions.reduce((n: number, q: any, i: number) => n + (answers[i] === q.correctIndex ? 1 : 0), 0);
  const score = Math.round((correct / quiz.questions.length) * 100);
  const passed = score >= (acc.course.passingScore ?? 70);
  await QuizAttempt.create({ learner: learnerId, course: courseId, score, passed });
  const p = await recompute(learnerId, courseId);
  return { ok: true as const, score, passed, attemptsLeft: Math.max((acc.course.maxAttempts ?? 3) - used - 1, 0), percent: p.percent, complete: p.complete };
}

export async function progressReport() {
  const assigns = (await CourseAssignment.find().populate("learner", "name email").populate("course", "title").limit(5000).lean()) as any[];
  return Promise.all(assigns.map(async (a) => {
    if (!a.learner || !a.course) return null;
    const p = await progressFor(id(a.learner._id), id(a.course._id));
    return { learner: a.learner.name, email: a.learner.email, course: a.course.title, lessons: `${p.requiredDone}/${p.requiredTotal}`, bestScore: p.hasQuiz ? p.best : "", attempts: p.attempts, percent: p.percent, completedAt: a.completedAt ? new Date(a.completedAt).toISOString() : "" };
  })).then((r) => r.filter(Boolean));
}
