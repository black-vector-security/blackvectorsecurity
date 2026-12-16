import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const env = { GRAPH_TENANT_ID: "tenant-1", GRAPH_CLIENT_ID: "client-1", GRAPH_CLIENT_SECRET: "secret-1" };

describe("email sending via Microsoft Graph", () => {
  const calls: { url: string; init: RequestInit }[] = [];
  beforeEach(() => {
    calls.length = 0;
    Object.assign(process.env, env);
    delete process.env.SMTP_HOST;
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return url.includes("oauth2") ? new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 })) : new Response(null, { status: 202 });
    }));
  });
  afterEach(() => { vi.unstubAllGlobals(); for (const k of Object.keys(env)) delete process.env[k]; });

  it("sends system mail as noreply@ and client mail as clientservices@, never saving a copy", async () => {
    const { sendEmail } = await import("@/lib/email");
    expect(await sendEmail({ from: "system", to: "a@example.com", subject: "S", text: "t" })).toBe("sent");
    expect(await sendEmail({ from: "client", to: "b@example.com", subject: "C", text: "t" })).toBe("sent");
    const sends = calls.filter((c) => c.url.includes("/sendMail"));
    expect(sends[0].url).toContain("/users/noreply%40blackvectorsecurity.com/sendMail");
    expect(sends[1].url).toContain("/users/clientservices%40blackvectorsecurity.com/sendMail");
    const body = JSON.parse(String(sends[0].init.body));
    expect(body.saveToSentItems).toBe(false);
    expect(body.message.toRecipients[0].emailAddress.address).toBe("a@example.com");
    expect(calls.filter((c) => c.url.includes("oauth2")).length).toBe(1); // token is reused
  });

  it("reports failure instead of throwing when Graph refuses", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url.includes("oauth2") ? new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 })) : new Response(JSON.stringify({ error: { code: "ErrorAccessDenied" } }), { status: 403 }))));
    const { sendEmail } = await import("@/lib/email");
    expect(await sendEmail({ from: "system", to: "a@example.com", subject: "S", text: "t" })).toBe("failed");
  });

  it("does nothing when no mail transport is configured", async () => {
    for (const k of Object.keys(env)) delete process.env[k];
    const { sendEmail } = await import("@/lib/email");
    expect(await sendEmail({ from: "system", to: "a@example.com", subject: "S", text: "t" })).toBe("not-configured");
  });
});
