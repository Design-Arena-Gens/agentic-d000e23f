import { NextRequest } from "next/server";
import { z } from "zod";
import { crawlFundingArticles } from "@/app/lib/sources";
import { enrichBrandRecords } from "@/app/lib/enrich";

export const dynamic = "force-dynamic";

const Body = z.object({
  limit: z.number().int().min(5).max(200).default(25),
});

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => ({}));
  const parsed = Body.safeParse(json);
  const limit = parsed.success ? parsed.data.limit : 25;

  const base = await crawlFundingArticles({ limit });
  const items = await enrichBrandRecords(base.slice(0, limit));

  return new Response(JSON.stringify({ items }), {
    headers: { "Content-Type": "application/json" },
  });
}
