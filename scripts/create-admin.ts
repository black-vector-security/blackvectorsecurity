/* Usage: npm run create-admin -- "Full Name" admin@example.com
 * The password is read from the ADMIN_PASSWORD env var or prompted (hidden) — never passed on the command line. */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline";
import { User } from "../src/models";

try { process.loadEnvFile(".env.local"); } catch { /* env may come from the shell */ }

function promptHidden(q: string): Promise<string> {
  return new Promise((res) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // @ts-expect-error private API used to mute echo
    rl._writeToOutput = (s: string) => { if (s.includes(q)) process.stdout.write(s); };
    rl.question(q, (a) => { rl.close(); process.stdout.write("\n"); res(a); });
  });
}

async function main() {
  const [argName, argEmail, role = "ADMIN"] = process.argv.slice(2);
  const name = argName || process.env.ADMIN_NAME;
  const email = argEmail || process.env.ADMIN_EMAIL;
  if (!name || !email) throw new Error('Set ADMIN_NAME/ADMIN_EMAIL in .env.local or run: npm run create-admin -- "Full Name" email@example.com');
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  const password = process.env.ADMIN_PASSWORD || (await promptHidden("Password (12+ chars, upper, lower, number): "));
  const strong = password.length >= 12 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
  if (!strong) {
    if (process.env.ADMIN_ALLOW_WEAK !== "true") throw new Error("Password too weak (12+ chars, upper, lower, number). Set ADMIN_ALLOW_WEAK=true to override.");
    console.warn("WARNING: weak password accepted via ADMIN_ALLOW_WEAK. Change it immediately after first login.");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const e = email.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email: e });
  if (existing) { await User.updateOne({ _id: existing._id }, { passwordHash, disabled: false, $inc: { sessionVersion: 1 } }); console.log("Existing user: password reset and sessions revoked."); }
  else { await User.create({ name, email: e, passwordHash, role: role === "LEARNER" ? "LEARNER" : "ADMIN" }); console.log(`${role} created.`); }
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
