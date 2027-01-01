import type { MetadataRoute } from "next";
import { BOARDS, board, borrowsPosts, href } from "@/lib/data";

export const dynamic = "force-static";

const SITE = "https://hansungchurch.com";

const PAGES: [string, number][] = [
  ["/", 1], ["/about/", 0.8], ["/about/staff/", 0.7], ["/ministries/", 0.8],
  ["/worship/", 0.9], ["/live/", 0.8], ["/giving/", 0.7], ["/location/", 0.8],
  ["/newcomer/", 0.8], ["/happy/", 0.7], ["/tv/", 0.8], ["/life/", 0.8], ["/privacy/", 0.3],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const out: MetadataRoute.Sitemap = PAGES.map(([p, priority]) => ({
    url: SITE + p, lastModified: now, changeFrequency: p === "/" ? "daily" : "weekly", priority,
  }));
  for (const b of BOARDS) {
    const posts = board(b.slug).posts;
    if (!posts.length) continue;
    out.push({ url: SITE + href(b), lastModified: now, changeFrequency: "weekly", priority: 0.6 });
    if (borrowsPosts(b.slug)) continue;  // 글은 원래 칸 주소에 있다
    for (const p of posts) {
      out.push({ url: SITE + href(b, p.seq), lastModified: p.date ? new Date(p.date) : now, changeFrequency: "monthly", priority: 0.5 });
    }
  }
  return out;
}
