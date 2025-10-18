import crypto from "node:crypto";
import { getAppConfig, getSmtpConfig, getTestInboxes } from "./config";
import { addTest, updateTest, getTest } from "./store";
import { searchMessageWithCode } from "./imapClient";
import nodemailer from "nodemailer";

const jobs = (globalThis.__deliverabilityJobs = globalThis.__deliverabilityJobs || new Map());

export function generateTestCode() {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

export async function createTest({ userEmail, customInboxes }) {
  const id = crypto.randomUUID();
  const code = generateTestCode();
  const config = getAppConfig();
  const inboxes = Array.isArray(customInboxes) && customInboxes.length > 0 ? customInboxes.slice(0, 5) : getTestInboxes();
  const recipients = inboxes.map((i) => ({ provider: i.provider, email: i.email }));

  const test = {
    id,
    code,
    userEmail,
    recipients,
    status: "pending",
    startedAt: new Date().toISOString(),
    completedAt: null,
    results: {},
    score: null,
    shareUrl: `${config.baseUrl}/report/${id}`,
  };

  await addTest(test);

  // Start background job
  const job = startPoller(test, inboxes, config);
  jobs.set(id, job);

  return test;
}

export function getJob(id) {
  return jobs.get(id) || null;
}

async function startPoller(test, inboxes, config) {
  await updateTest(test.id, { status: "running" });

  const start = Date.now();
  const timeoutAt = start + config.pollTimeoutMs;
  const results = {};

  async function tick() {
    for (const inbox of inboxes) {
      const key = `${inbox.provider}:${inbox.email}`;
      if (results[key]?.received) continue; // already found
      const res = await searchMessageWithCode(inbox, test.code);
      results[key] = res;
    }

    const allDone = inboxes.every((inbox) => {
      const key = `${inbox.provider}:${inbox.email}`;
      const r = results[key];
      // done if either found, not configured, or we surpassed timeout
      return r?.received || r?.folder === "not_configured";
    });

    await updateTest(test.id, { results });

    if (allDone || Date.now() > timeoutAt) {
      await finalize(test.id, inboxes);
      return;
    }

    setTimeout(tick, config.pollIntervalMs).unref?.();
  }

  setTimeout(tick, 1000).unref?.();
}

async function finalize(id, inboxes) {
  const test = await getTest(id);
  if (!test) return;
  const keys = inboxes.map((inbox) => `${inbox.provider}:${inbox.email}`);
  const receivedGood = keys.filter((k) => {
    const r = test.results[k];
    return r && r.folder !== "not_configured" && r.received && r.folder !== "spam";
  }).length;
  // Exclude not-configured inboxes from denominator
  const totalCount = keys.filter((k) => {
    const r = test.results[k];
    return r && r.folder !== "not_configured";
  }).length || 1;
  const score = Math.round((receivedGood / totalCount) * 100);

  await updateTest(id, {
    status: "completed",
    completedAt: new Date().toISOString(),
    score,
  });

  await sendReportEmail(await getTest(id));
}

async function sendReportEmail(test) {
  const smtp = getSmtpConfig();
  if (!smtp || !test?.userEmail) return;
  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.auth,
    });

    const lines = [];
    lines.push(`Deliverability report for test ${test.id}`);
    lines.push("");
    lines.push(`Unique code: ${test.code}`);
    lines.push(`Score: ${test.score}%`);
    lines.push("");
    lines.push("Results:");
    for (const [key, r] of Object.entries(test.results || {})) {
      lines.push(`- ${key}: ${r?.received ? `received in ${r.folder}` : r?.folder === "not_configured" ? "not configured" : "not found"}`);
    }
    lines.push("");
    lines.push(`Full report: ${test.shareUrl}`);

    await transporter.sendMail({
      from: smtp.from,
      to: test.userEmail,
      subject: `Your deliverability report (${test.score}%)`,
      text: lines.join("\n"),
    });
  } catch (err) {
    // ignore failing email in dev
    console.error("Failed to send report email:", err?.message || err);
  }
}