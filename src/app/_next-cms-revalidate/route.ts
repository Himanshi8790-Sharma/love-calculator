import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { clearCmsCache } from "@/lib/cms";

export async function POST(request: Request) {
  const secret = request.headers.get("x-cms-revalidate-secret") || "";
  const expected =
    process.env.SESSION_SECRET?.trim() ||
    "dev-fallback-session-secret-change-in-production";

  if (!secret || secret !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    clearCmsCache();
    const body = (await request.json().catch(() => ({}))) as {
      paths?: string[];
    };
    const paths = Array.isArray(body.paths) ? body.paths : ["/"];
    for (const p of paths) {
      if (typeof p === "string" && p.startsWith("/")) {
        revalidatePath(p);
      }
    }
    revalidatePath("/", "layout");
    return NextResponse.json({ revalidated: true, paths });
  } catch (err) {
    console.error("Revalidate error:", err);
    return NextResponse.json({ error: "Revalidate failed" }, { status: 500 });
  }
}
