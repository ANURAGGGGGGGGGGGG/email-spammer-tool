"use client";
import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const [inboxes, setInboxes] = useState([]);
  const [useCustom, setUseCustom] = useState(false);
  const [customInboxes, setCustomInboxes] = useState([]);
  const [userEmail, setUserEmail] = useState("");
  const [starting, setStarting] = useState(false);
  const [test, setTest] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetch("/api/inboxes")
      .then((r) => r.json())
      .then((d) => setInboxes(d.inboxes || []))
      .catch(() => setInboxes([]));
  }, []);

  useEffect(() => {
    let t;
    if (test?.id) {
      const poll = async () => {
        try {
          const r = await fetch(`/api/tests/${test.id}/status`);
          const d = await r.json();
          setStatus(d);
          if (d.status !== "completed") {
            t = setTimeout(poll, 5000);
          }
        } catch (e) {}
      };
      poll();
    }
    return () => t && clearTimeout(t);
  }, [test?.id]);

  const canStart = useMemo(() => userEmail.trim().length > 3 && /@/.test(userEmail), [userEmail]);

  const onStart = async () => {
    setStarting(true);
    try {
      const r = await fetch("/api/tests/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          inboxes: useCustom
            ? customInboxes
                .filter((i) => i.email && i.pass)
                .slice(0, 5)
            : [],
        }),
      });
      const d = await r.json();
      setTest(d);
    } catch (e) {}
    setStarting(false);
  };

  return (
    <div className="font-sans min-h-screen p-8 sm:p-20">
      <main className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold">Email Spam Report Tool</h1>
          <p className="text-gray-600">Send a test email to our inboxes and we’ll analyze where it lands.</p>
        </header>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Test Inboxes</h2>
          <div className="rounded border">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
              {(!useCustom && inboxes.length === 0) && (
                <div className="text-gray-600">Loading inboxes…</div>
              )}
              {(useCustom ? customInboxes : inboxes).map((i, idx) => (
                <div key={idx} className="p-3 rounded border bg-white text-black">
                  <div className="text-sm font-semibold">{i.provider}</div>
                  <div className="font-mono text-sm mt-1">{i.email}</div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-600">You’ll send one email to all these addresses. Include the test code in the subject or body.</p>
          <div className="p-4 rounded border bg-white/50">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} />
              Use my own inboxes (IMAP)
            </label>
            {useCustom && (
              <div className="mt-4 space-y-3">
                {customInboxes.map((i, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input className="px-3 py-2 rounded border" placeholder="Provider (e.g., Gmail)" value={i.provider || ""} onChange={(e) => {
                      const next = [...customInboxes];
                      next[idx] = { ...next[idx], provider: e.target.value };
                      setCustomInboxes(next);
                    }} />
                    <input className="px-3 py-2 rounded border" placeholder="Email" value={i.email || ""} onChange={(e) => {
                      const next = [...customInboxes];
                      next[idx] = { ...next[idx], email: e.target.value };
                      setCustomInboxes(next);
                    }} />
                    <input className="px-3 py-2 rounded border" placeholder="App password / IMAP password" value={i.pass || ""} onChange={(e) => {
                      const next = [...customInboxes];
                      next[idx] = { ...next[idx], pass: e.target.value };
                      setCustomInboxes(next);
                    }} />
                  </div>
                ))}
                <div className="flex gap-2">
                  <button className="px-3 py-2 rounded border" onClick={() => setCustomInboxes((prev) => prev.length < 5 ? [...prev, { provider: "", email: "", pass: "" }] : prev)}>Add inbox</button>
                  <button className="px-3 py-2 rounded border" onClick={() => setCustomInboxes((prev) => prev.slice(0, -1))} disabled={customInboxes.length === 0}>Remove last</button>
                </div>
                <div className="text-xs text-gray-600">We only use these details to check your inboxes via IMAP during this test. They are not stored or shared.</div>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Start the Test</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              className="flex-1 px-3 py-2 rounded border"
              placeholder="Your email to receive the report"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
            />
            <button
              className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
              onClick={onStart}
              disabled={!canStart || starting}
            >
              {starting ? "Starting…" : "Start Test"}
            </button>
          </div>
          {test?.code && (
            <div className="p-4 rounded border bg-white/50">
              <div className="text-sm text-gray-600">Your unique test code</div>
              <div className="font-mono text-lg">{test.code}</div>
              <div className="text-sm text-gray-600 mt-2">Include this code in the subject or body when you send the email.</div>
            </div>
          )}
        </section>

        {status && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Live Status</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(status.results || {}).map(([key, r]) => (
                <div key={key} className="p-4 rounded border bg-white text-black">
                  <div className="text-sm font-semibold">{key}</div>
                  <div className="mt-2 text-sm">
                    {r?.received ? (
                      <span className="px-2 py-1 rounded bg-green-100 text-green-700">Received in {r.folder}</span>
                    ) : r?.folder === "not_configured" ? (
                      <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">Inbox not configured</span>
                    ) : (
                      <span className="px-2 py-1 rounded bg-gray-100 text-gray-700">Checking…</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {status.status === "completed" && (
              <div className="p-4 rounded border bg-white/50">
                <div className="text-sm text-gray-600">Completed</div>
                <div className="text-lg font-semibold">Overall score: {status.score}%</div>
                <a className="mt-2 inline-block px-4 py-2 rounded bg-black text-white" href={status.shareUrl}>Open full report</a>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}