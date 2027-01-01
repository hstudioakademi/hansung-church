import fs from "node:fs";
import path from "node:path";

export type Post = {
  seq: number; title: string; date: string; views: number;
  bible: string; preacher: string; youtube: string[];
  body: string; files: { name: string; url: string }[]; images: string[];
};
export type Board = { code: string; name: string; group: string; posts: Post[] };
import { BOARDS, asset, href, type BoardMeta, type Section } from "./boards";
export { BOARDS, asset, href, BASE, MENU, type BoardMeta, type Section } from "./boards";

const ROOT = process.cwd();
const cache = new Map<string, Board>();


function clean(p: Post): Post {
  let body = p.body
    .replace(/<img(?![^>]*hansung-h-village)[^>]+src="https?:[^"]*"[^>]*>/g, "") // 원본에서도 깨진(404) 이미지. 빌리지 사진은 남긴다
    .replace(/\son\w+="[^"]*"/g, "")
    .replace(/href="javascript:[^"]*"/g, 'href="#"')
    .replace(/src="(media\/[^"]+)"/g, (_, m) => `src="${asset(m)}" loading="lazy"`)
    .replace(/<a href="(?!https?:|#|mailto:)[^"]*"/g, '<a href="#"');
  if (!/<img/.test(body) && body.replace(/<[^>]+>|&nbsp;|\s/g, "") === "") body = "";
  return { ...p, body, images: p.images.filter((i) => i.startsWith("media/") || i.includes("hansung-h-village")) };
}

export function board(slug: string): BoardMeta & { posts: Post[] } {
  const meta = BOARDS.find((b) => b.slug === slug);
  if (!meta) throw new Error("unknown board " + slug);
  if (!cache.has(meta.code)) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", meta.code + ".json"), "utf8")) as Board;
    cache.set(meta.code, { ...raw, posts: raw.posts.map(clean) });
  }
  return { ...meta, posts: cache.get(meta.code)!.posts };
}

export const boardsOf = (s: Section) => BOARDS.filter((b) => b.section === s && board(b.slug).posts.length);
/** 메뉴에 보이는 게시판. 글 쪽은 그대로 두고 칸만 뺀다.
 *  갤러리H는 작품이 H-빌리지에 올라가고, 금요설교·특새설교는 특별집회에서 함께 본다. */
const HIDDEN = ["gallery", "friday", "dawn", "darak"];  // 다락방 교안은 부서 소개 「교구·다락방」에서 본다
export const listedBoards = (s: Section) => boardsOf(s).filter((x) => !HIDDEN.includes(x.slug));
/** 글이 제 칸에 따로 있지 않고 다른 칸의 글을 모아 보여 주는 칸. 목록 쪽만 만들고 글 쪽은 만들지 않는다. */
const BORROWED = ["wordcard"];
export const borrowsPosts = (slug: string) => BORROWED.includes(slug);
export const postBoards = (s: Section) => boardsOf(s).filter((x) => !BORROWED.includes(x.slug));

const meta = (slug: string) => BOARDS.find((b) => b.slug === slug)!;
/** 담임목사 말씀인지. 주일설교 칸에는 담임목사 말씀만 둔다. */
const senior = (p: Post) => `${p.preacher} ${p.title}`.includes("도원욱");
/** 제목 속 「n부」. 같은 날 예배는 1부부터 차례로 본다. */
export const part = (t: string) => { const m = t.match(/(\d+)\s*부/); return m ? Number(m[1]) : 0; };
/** 글 차례: 날짜가 새것부터, 같은 날은 1부·2부·3부 차례로. */
export const byDate = (a: { date: string; title: string; seq: number }, b: { date: string; title: string; seq: number }) =>
  b.date.localeCompare(a.date) || part(a.title) - part(b.title) || b.seq - a.seq;
/** 금요성령집회와 특별새벽기도회는 담임목사 말씀이어도 특별집회에서 본다. */
const weekday = (p: Post) => /금요성령집회|금요예배|특별새벽|특새|신년금식|말씀축제|행축콘퍼런스|아카데미/.test(p.title);
/** 주일설교 칸에 둘 말씀. */
const sundayOnly = (p: Post) => senior(p) && !weekday(p);
/** 담임목사님 주일 말씀을 한 장에 담은 카드. 소식 칸에 올라오지만 말씀카드 칸에서 모아 본다. */
const wordCard = (p: Post) => /설교\s*노트/.test(p.title);
/** 그 글이 어느 칸에 묶여 보이는지. 주소는 글이 원래 있던 칸 그대로다. */
export function shownIn(m: BoardMeta, p: Post): BoardMeta {
  if (m.slug === "friday" || m.slug === "dawn") return meta("special");
  if (m.slug === "sunday" && !sundayOnly(p)) return meta("special");
  if (m.slug === "news" && wordCard(p)) return meta("wordcard");
  return m;
}
/** 한 칸에 보여 줄 글. 특별집회는 주일 강단에 선 강사 말씀과 옛 금요·특새 설교까지 모은다. */
export function listFor(slug: string): { post: Post; meta: BoardMeta }[] {
  if (slug === "sunday") return board("sunday").posts.filter(sundayOnly).map((post) => ({ post, meta: meta("sunday") }));
  if (slug === "special")
    return [...["special", "friday", "dawn"].flatMap((s) => board(s).posts.map((post) => ({ post, meta: meta(s) }))),
            ...board("sunday").posts.filter((p) => !sundayOnly(p)).map((post) => ({ post, meta: meta("sunday") }))]
      .sort((a, b) => byDate(a.post, b.post));
  // 말씀카드는 소식 칸에 올라온 설교 노트를 모아 본다. 주소는 소식 그대로.
  if (slug === "wordcard") return board("news").posts.filter(wordCard).map((post) => ({ post, meta: meta("news") }));
  if (slug === "news") return board("news").posts.filter((p) => !wordCard(p)).map((post) => ({ post, meta: meta("news") }));
  return board(slug).posts.map((post) => ({ post, meta: meta(slug) }));
}

export const ytThumb = (id: string, q: "hq" | "maxres" = "hq") => `https://i.ytimg.com/vi/${id}/${q}default.jpg`;

/** 목록·카드용 대표 이미지 */
export function cover(p: Post): string | null {
  if (p.youtube[0]) return ytThumb(p.youtube[0]);
  return p.images[0] ? asset(p.images[0]) : null;
}

/** "[한성교회 주일예배 도원욱 목사 설교] 죽을 때 산다_2026.10.4" → { title: "죽을 때 산다", who: "" } */
export function niceTitle(p: Post, meta: BoardMeta): { title: string; who: string } {
  let t = p.title.trim();
  if (meta.section !== "tv") return { title: t, who: "" };
  t = t.replace(/^\[[^\]]*\]\s*/, "").replace(/^\d{6}\s+/, "");
  const parts = t.split(/\s*_\s*/);
  let main = parts[0];
  const who = parts.slice(1).find((x) => /(목사|전도사|간사|찬양대|강도사|교수)/.test(x))?.replace(/\s*\(.*$/, "") ?? "";
  main = main.replace(/\s*\([^)]*\d+:\d+[^)]*\)\s*$/, "").trim();
  return { title: main || p.title, who: who || p.preacher };
}

export const fmtDate = (d: string) => d.replace(/-/g, ".");

export type Site = {
  greeting: { credentials: string[]; headline: string; paragraphs: string[] };
  pastors: { group: string; members: Person[] }[];
  stewards: { group: string; members: Person[] }[];
  worship: Record<string, [string, string, string][]>;
  giving: { note: string; accounts: { label: string; bank: string; no: string }[]; items: [string, string][]; banks: [string, string][] };
  directions: { lines: string[]; maps: string[] };
  newcomer: { lines: string[]; form: string; images: string[] };
  live: { lines: string[]; youtube: string };
  happy: { lines: string[]; links: [string, string][] };
  home: { slides: string[]; video: string };
  contact: { zip: string; address: string; denomination: string; tel: string; fax: string; email: string; sns: Record<string, string> };
};
export type Person = { name: string; role: string; email: string; photo: string; sermons: { board: string; code: string } | null };

let siteCache: Site | null = null;
export function site(): Site {
  return (siteCache ??= JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site.json"), "utf8")));
}

/** 홈 화면용: 여러 게시판에서 최신 글을 날짜순으로 */
/** 직분을 뗀 이름. 「민상덕 목사」 -> 「민상덕」 */
export const plainName = (n: string) =>
  n.replace(/\s*(원로목사|담임목사|부목사|목사|강도사|전도사|선교사|간사|장로|권사|집사|사모|교수|대표|원장|소장|부사장)\s*$/, "").trim();

/** 설교·찬양 게시판을 통틀어 그 사람이 맡은 글 */
export function byPerson(name: string): { post: Post; meta: BoardMeta }[] {
  const key = plainName(name);
  if (!key) return [];
  const out: { post: Post; meta: BoardMeta }[] = [];
  for (const m of BOARDS.filter((b) => b.section === "tv")) {
    for (const post of board(m.slug).posts) {
      const who = niceTitle(post, m).who || post.preacher;
      if (who.includes(key)) out.push({ post, meta: m });
    }
  }
  return out.sort((a, b) => (a.post.date < b.post.date ? 1 : -1));
}

export function latest(slugs: string[], n: number) {
  return slugs
    .flatMap((s) => listFor(s).slice(0, n).map(({ post, meta }) => ({ p: post, meta })))
    .sort((a, b) => byDate(a.p, b.p))
    .slice(0, n);
}

