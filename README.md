This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the app.

## Email Spam Report Tool

This app lets you run a deliverability test by sending an email to several test inboxes. The app detects whether your email lands in Inbox, Spam, or Promotions and generates a shareable report.

### Configure Test Inboxes & SMTP

1. Copy `.env.local.example` to `.env.local` and fill in real credentials for up to 5 inboxes (e.g., Gmail, Outlook, Yahoo). At minimum, set `TEST_GMAIL_EMAIL` and `TEST_GMAIL_APP_PASSWORD` for Gmail.
2. Optionally configure `SMTP_*` to email the report to the user.

### Use Custom Inboxes from the Frontend (No .env required)

- On the homepage, toggle `Use my own inboxes (IMAP)`.
- Add up to 5 inbox entries with:
  - `Provider` (free text, e.g., Gmail, Outlook)
  - `Email` (the mailbox address to check)
  - `App password / IMAP password` (for IMAP login; Gmail requires an App Password)
- These credentials are used in-memory only for the duration of the test and are not persisted server-side.
- Click `Start Test`, then send a single email to the shown inboxes including the test code in the subject or body.
- The status cards will update as messages are detected across your custom inboxes.

### How It Works

- Start a test on the homepage by entering your email (where the report will be sent).
- The app generates a unique test code.
- Send one email from your own account to the shown test inbox addresses and include the code in the subject or body.
- The backend polls the configured inboxes via IMAP for up to 5 minutes, finds the message, and detects the folder.
- A score is computed and a report is available at a shareable link and (optionally) emailed to you.

### Notes

- Gmail Promotions detection uses Gmail labels via IMAP and may vary depending on account configuration.
- If an inbox is not configured, it’s shown as `not-configured` and excluded from scoring.
- This demo uses a local JSON file at `data/tests.json` to store test history.
- When using custom inboxes from the frontend, only recipient metadata is stored; credentials are never written to disk.


## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
