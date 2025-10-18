import { getTest } from "@/lib/store";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ReportPage({ params }) {
  const { id } = await params;
  const test = await getTest(id);

  if (!test) {
    return (
      <div className="min-h-screen p-8 sm:p-20 font-sans">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-semibold">Report not found</h1>
          <p className="mt-2 text-gray-600">No deliverability test found for this link.</p>
          <Link href="/" className="mt-6 inline-block px-4 py-2 rounded bg-black text-white">
            Start a new test
          </Link>
        </div>
      </div>
    );
  }

  const items = Object.entries(test.results || {}).map(([key, r]) => ({ key, r }));

  return (
    <div className="min-h-screen p-8 sm:p-20 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Deliverability Report</h1>
          <span className="text-sm text-gray-500">Test ID: {test.id}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded border bg-gray-800 border-gray-700 text-white">
            <div className="text-xs text-gray-300">Unique Code</div>
            <div className="text-lg font-mono text-white">{test.code}</div>
          </div>
          <div className="p-4 rounded border bg-gray-800 border-gray-700 text-white">
            <div className="text-xs text-gray-300">Status</div>
            <div className="text-lg text-white">{test.status}</div>
          </div>
          <div className="p-4 rounded border bg-gray-800 border-gray-700 text-white">
            <div className="text-xs text-gray-300">Deliverability Score</div>
            <div className="text-lg font-semibold text-white">{test.score ?? 0}%</div>
          </div>
        </div>

        <div className="rounded border">
          <div className="p-4 border-b bg-gray-50 text-black">Results</div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.length === 0 && (
              <div className="text-black">No results recorded yet.</div>
            )}
            {items.map(({ key, r }) => (
              <div key={key} className="p-4 rounded border bg-white">
                <div className="text-sm font-semibold text-black">{key}</div>
                <div className="mt-2 text-sm">
                  {r?.received ? (
                    <span className="px-2 py-1 rounded bg-green-100 text-black">Received in {r.folder}</span>
                  ) : r?.folder === "not_configured" ? (
                    <span className="px-2 py-1 rounded bg-yellow-100 text-black">Inbox not configured</span>
                  ) : (
                    <span className="px-2 py-1 rounded bg-gray-100 text-black">Not found yet</span>
                  )}
                </div>
                {r?.subject && (
                  <div className="mt-2 text-xs text-black">Subject: {r.subject}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Link href="/" className="px-4 py-2 rounded bg-black text-white">Run another test</Link>
          <a href={test.shareUrl} className="px-4 py-2 rounded border" target="_blank" rel="noopener noreferrer">Open shareable link</a>
        </div>
      </div>
    </div>
  );
}