import { NextResponse } from "next/server";
import { createTest } from "@/lib/testService";
import { getTestInboxes } from "@/lib/config";

function sanitizeInboxes(inboxes) {
  if (!Array.isArray(inboxes)) return [];
  const presets = {
    gmail: { host: "imap.gmail.com", port: 993, secure: true },
    outlook: { host: "outlook.office365.com", port: 993, secure: true },
    yahoo: { host: "imap.mail.yahoo.com", port: 993, secure: true },
    icloud: { host: "imap.mail.me.com", port: 993, secure: true },
    aol: { host: "imap.aol.com", port: 993, secure: true },
  };
  return inboxes
    .slice(0, 5)
    .map((i) => {
      const provider = String(i.provider || "Custom").trim();
      const email = String(i.email || "").trim();
      const pass = String(i.pass || i.password || "").trim();
      const preset = presets[(provider || "").toLowerCase()] || {};
      const host = String(i.host || preset.host || "").trim();
      const port = Number(i.port || preset.port || 993);
      const secure = typeof i.secure === "boolean" ? i.secure : (preset.secure ?? true);

      if (!email || !pass || !host || !port) return null;
      return {
        provider,
        email,
        imap: {
          host,
          port,
          secure,
          auth: { user: email, pass },
        },
      };
    })
    .filter(Boolean);
}

export async function POST(req) {
  try {
    const body = await req.json();
    const userEmail = String(body?.userEmail || "").trim();
    const customInboxes = sanitizeInboxes(body?.inboxes || []);
    if (!userEmail) {
      return NextResponse.json({ error: "Missing userEmail" }, { status: 400 });
    }
    const test = await createTest({ userEmail, customInboxes });
    const inboxes = customInboxes.length ? customInboxes : getTestInboxes();
    return NextResponse.json({
      id: test.id,
      code: test.code,
      recipients: inboxes.map((i) => ({ provider: i.provider, email: i.email })),
      shareUrl: test.shareUrl,
      status: test.status,
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}