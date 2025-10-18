import { NextResponse } from "next/server";
import { getTest } from "@/lib/store";

export async function GET(_req, ctx) {
  const { id } = await ctx.params;
  const test = await getTest(id);
  if (!test) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(test);
}