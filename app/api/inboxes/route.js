import { NextResponse } from "next/server";
import { getTestInboxes } from "@/lib/config";

export async function GET() {
  const inboxes = getTestInboxes().map((i) => ({ provider: i.provider, email: i.email }));
  return NextResponse.json({ inboxes });
}