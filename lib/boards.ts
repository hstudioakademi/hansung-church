// 클라이언트에서도 쓰는 순수 데이터(파일 읽기 없음)
export type Section = "tv" | "life";
export type BoardMeta = { slug: string; code: string; name: string; section: Section; kind: "video" | "photo" | "text"; blurb: string };

// URL 슬러그 ↔ 공식 게시판 코드. 순서가 메뉴 순서다.
export const BOARDS: BoardMeta[] = [
  { slug: "sunday", code: "worship01_1", name: "주일설교", section: "tv", kind: "video", blurb: "도원욱 담임목사의 주일예배 말씀" },
  { slug: "wednesday", code: "worship01_3", name: "수요예배", section: "tv", kind: "video", blurb: "HUG수요오전예배와 수요저녁예배" },
  { slug: "morning", code: "dawn_daily", name: "새벽예배", section: "tv", kind: "video", blurb: "매일 아침 드리는 새벽예배 말씀" },
  { slug: "special", code: "worship01_4", name: "특별집회", section: "tv", kind: "video", blurb: "금요성령집회와 특별집회 말씀" },
  { slug: "youth", code: "worship01_5", name: "청년예배설교", section: "tv", kind: "video", blurb: "청년부 주일예배 말씀" },
  { slug: "tuesday", code: "worship01_7", name: "화요전도예배", section: "tv", kind: "video", blurb: "행복전도대와 함께하는 화요전도예배" },
  { slug: "friday", code: "worship01_2", name: "금요설교", section: "tv", kind: "video", blurb: "금요성령집회 지난 말씀" },
  { slug: "dawn", code: "special02", name: "특새설교", section: "tv", kind: "video", blurb: "특별새벽기도회 지난 말씀" },
  { slug: "story", code: "story", name: "한성이야기", section: "tv", kind: "video", blurb: "행사와 선교, 새가족을 담은 후기 영상" },
  { slug: "event", code: "event", name: "행사", section: "tv", kind: "video", blurb: "발표회와 수련회, 집회 실황" },
  { slug: "praise-sunday", code: "worship02_1", name: "주일찬양", section: "tv", kind: "video", blurb: "주일예배 실황 찬양" },
  { slug: "praise-friday", code: "worship02_2", name: "금요찬양", section: "tv", kind: "video", blurb: "금요성령집회 찬양" },
  { slug: "choir", code: "worship02_3", name: "찬양대", section: "tv", kind: "video", blurb: "주일예배 찬양대 찬양" },
  { slug: "notice", code: "community01", name: "공지사항", section: "life", kind: "text", blurb: "교회 행정 안내와 신청" },
  { slug: "news", code: "news01", name: "소식", section: "life", kind: "photo", blurb: "카드로 보는 한 주의 교회 이야기" },
  { slug: "wordcard", code: "news01", name: "말씀카드", section: "life", kind: "photo", blurb: "담임목사님 주일 말씀을 한 장으로" },
  { slug: "photo", code: "community02", name: "사진첩", section: "life", kind: "photo", blurb: "예배와 행사 현장을 담은 사진" },
  { slug: "bulletin", code: "intro04", name: "교회주보", section: "life", kind: "photo", blurb: "매주 발행하는 한성교회 주보" },
  { slug: "darak", code: "darak01", name: "다락방 교안", section: "life", kind: "photo", blurb: "이번 주 다락방에서 나눌 본문과 질문" },
  { slug: "dawn-grace", code: "special01", name: "은혜나눔", section: "life", kind: "text", blurb: "성도님들이 나누는 은혜와 감사" },
  { slug: "gallery", code: "gallery01", name: "갤러리H", section: "life", kind: "photo", blurb: "교회 안 작은 미술관" },
];


export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** public/ 아래 파일 경로에 basePath를 붙인다. 외부 URL은 그대로. */
export const asset = (p: string) => (/^https?:/.test(p) ? p : `${BASE}/${p.replace(/^\//, "")}`);
export const href = (meta: BoardMeta, seq?: number) => `/${meta.section}/${meta.slug}/${seq ? seq + "/" : ""}`;

/** H-빌리지. 지금 작품이 올라가는 갤러리가 여기 있다. */
export const VILLAGE = "https://hansung-h-village.netlify.app/";

export const MENU: { title: string; en: string; items: [string, string][] }[] = [
  { title: "교회안내", en: "About", items: [["담임목사 소개", "/about/"], ["섬기는이들", "/about/staff/"], ["부서 소개", "/ministries/"], ["예배안내", "/worship/"], ["교회주보", "/life/bulletin/"], ["온라인헌금", "/giving/"], ["오시는길", "/location/"], ["새가족 등록", "/newcomer/"]] },
  { title: "한성TV", en: "Watch", items: BOARDS.filter((b) => b.section === "tv" && !["friday", "dawn"].includes(b.slug)).map((b) => [b.name, href(b)] as [string, string]) },
  { title: "한성LIFE", en: "Life", items: BOARDS.filter((b) => b.section === "life" && !["bulletin", "gallery", "darak"].includes(b.slug)).map((b) => [b.name, href(b)] as [string, string]) },
  { title: "함께", en: "Together", items: [["예배생방송", "/live/"], ["H-빌리지", VILLAGE]] },
];
