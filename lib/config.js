import process from "node:process";

export function getTestInboxes() {
  const inboxes = [];

  // Gmail
  if (process.env.TEST_GMAIL_EMAIL) {
    inboxes.push({
      provider: "Gmail",
      email: process.env.TEST_GMAIL_EMAIL,
      imap: {
        host: process.env.TEST_GMAIL_IMAP_HOST || "imap.gmail.com",
        port: Number(process.env.TEST_GMAIL_IMAP_PORT || 993),
        secure: true,
        auth: {
          user: process.env.TEST_GMAIL_EMAIL,
          pass: process.env.TEST_GMAIL_APP_PASSWORD,
        },
      },
    });
  }

  // Outlook / Office365
  if (process.env.TEST_OUTLOOK_EMAIL) {
    inboxes.push({
      provider: "Outlook",
      email: process.env.TEST_OUTLOOK_EMAIL,
      imap: {
        host: process.env.TEST_OUTLOOK_IMAP_HOST || "outlook.office365.com",
        port: Number(process.env.TEST_OUTLOOK_IMAP_PORT || 993),
        secure: true,
        auth: {
          user: process.env.TEST_OUTLOOK_EMAIL,
          pass: process.env.TEST_OUTLOOK_PASSWORD,
        },
      },
    });
  }

  // Yahoo
  if (process.env.TEST_YAHOO_EMAIL) {
    inboxes.push({
      provider: "Yahoo",
      email: process.env.TEST_YAHOO_EMAIL,
      imap: {
        host: process.env.TEST_YAHOO_IMAP_HOST || "imap.mail.yahoo.com",
        port: Number(process.env.TEST_YAHOO_IMAP_PORT || 993),
        secure: true,
        auth: {
          user: process.env.TEST_YAHOO_EMAIL,
          pass: process.env.TEST_YAHOO_APP_PASSWORD,
        },
      },
    });
  }

  // iCloud
  if (process.env.TEST_ICLOUD_EMAIL) {
    inboxes.push({
      provider: "iCloud",
      email: process.env.TEST_ICLOUD_EMAIL,
      imap: {
        host: process.env.TEST_ICLOUD_IMAP_HOST || "imap.mail.me.com",
        port: Number(process.env.TEST_ICLOUD_IMAP_PORT || 993),
        secure: true,
        auth: {
          user: process.env.TEST_ICLOUD_EMAIL,
          pass: process.env.TEST_ICLOUD_APP_PASSWORD,
        },
      },
    });
  }

  // AOL
  if (process.env.TEST_AOL_EMAIL) {
    inboxes.push({
      provider: "AOL",
      email: process.env.TEST_AOL_EMAIL,
      imap: {
        host: process.env.TEST_AOL_IMAP_HOST || "imap.aol.com",
        port: Number(process.env.TEST_AOL_IMAP_PORT || 993),
        secure: true,
        auth: {
          user: process.env.TEST_AOL_EMAIL,
          pass: process.env.TEST_AOL_APP_PASSWORD,
        },
      },
    });
  }

  // Ensure there are at least 5 entries (fill placeholders if needed)
  while (inboxes.length < 5) {
    inboxes.push({
      provider: `Provider ${inboxes.length + 1}`,
      email: "not-configured@example.com",
      imap: null,
    });
  }

  return inboxes.slice(0, 5);
}

export function getAppConfig() {
  return {
    baseUrl: process.env.APP_BASE_URL || "http://localhost:3000",
    pollTimeoutMs: Number(process.env.TEST_POLL_TIMEOUT_MS || 300_000),
    pollIntervalMs: Number(process.env.TEST_POLL_INTERVAL_MS || 15_000),
  };
}

export function getSmtpConfig() {
  if (!process.env.SMTP_HOST) return null;
  return {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    from: process.env.SMTP_FROM || "Deliverability Report <noreply@example.com>",
  };
}