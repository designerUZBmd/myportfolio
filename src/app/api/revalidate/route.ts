import { NextResponse } from "next/server";
import { refreshSite } from "@/lib/refreshSite";

export async function POST() {
  refreshSite();
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
