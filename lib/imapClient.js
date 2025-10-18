import { ImapFlow } from "imapflow";

// Map common spam folder names
const SPAM_FOLDERS = [
  "Spam",
  "Junk",
  "Bulk Mail",
  "Junk Email",
  "Bulk",
];

export async function searchMessageWithCode(inbox, testCode) {
  if (!inbox?.imap) {
    return {
      provider: inbox?.provider || "Unknown",
      email: inbox?.email || "",
      received: false,
      folder: "not_configured",
      subject: null,
      date: null,
      meta: {},
    };
  }

  const client = new ImapFlow({
    host: inbox.imap.host,
    port: inbox.imap.port,
    secure: inbox.imap.secure,
    auth: inbox.imap.auth,
  });

  let result = {
    provider: inbox.provider,
    email: inbox.email,
    received: false,
    folder: "not_found",
    subject: null,
    date: null,
    meta: {},
  };

  try {
    await client.connect();

    // Prefer INBOX first
    const boxes = await client.list();
    const inboxBox = boxes.find((b) => /INBOX/i.test(b.path));
    const spamBox = boxes.find((b) => SPAM_FOLDERS.some((n) => new RegExp(n, "i").test(b.name)));

    // Check INBOX
    if (inboxBox) {
      await client.mailboxOpen(inboxBox.path);
      let uids = await client.search({ text: testCode });
      if (!uids.length) {
        // Fallback to subject search if full-text search misses
        uids = await client.search({ subject: testCode });
      }
      if (uids.length) {
        const msg = await client.fetch(uids[uids.length - 1], {
          envelope: true,
          source: false,
          labels: true, // Gmail only; ignored elsewhere
        });
        const envelope = msg.envelope || {};
        result = {
          ...result,
          received: true,
          folder: detectGmailCategory(msg) || "inbox",
          subject: envelope.subject || null,
          date: envelope.date || null,
        };
        await client.logout();
        return result;
      }
    }

    // Check common spam folders
    if (spamBox) {
      await client.mailboxOpen(spamBox.path);
      let uids = await client.search({ text: testCode });
      if (!uids.length) {
        uids = await client.search({ subject: testCode });
      }
      if (uids.length) {
        const msg = await client.fetch(uids[uids.length - 1], {
          envelope: true,
        });
        const envelope = msg.envelope || {};
        result = {
          ...result,
          received: true,
          folder: "spam",
          subject: envelope.subject || null,
          date: envelope.date || null,
        };
        await client.logout();
        return result;
      }
    }

    // If not found anywhere, return default
    await client.logout();
    return result;
  } catch (err) {
    result.meta.error = err?.message || String(err);
    try {
      await client.logout();
    } catch {}
    return result;
  }
}

function detectGmailCategory(msg) {
  const labels = msg?.labels || [];
  // Gmail labels often include strings like "\\Inbox" and "\\Category Promotions"
  const hasPromotions = labels.some((l) => /Category\s+Promotions|CATEGORY_PROMOTIONS/i.test(l));
  if (hasPromotions) return "promotions";
  return "inbox";
}