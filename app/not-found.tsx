"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageHero, { Wrap } from "@/components/PageHero";
import { ArrowUpRight } from "@/components/Icons";
import { BOARDS, href } from "@/lib/boards";

// 예전 홈페이지 주소(/EZ/rb/board.asp?...&tbcode=community01)로 들어온 사람을 새 게시판으로 이어 준다.
const GUIDE: [string, string][] = [
  ["예배안내", "/worship/"],
  ["지난 설교", "/tv/"],
  ["교회주보", "/life/bulletin/"],
  ["공지사항", "/life/notice/"],
  ["섬기는이들", "/about/staff/"],
  ["오시는길", "/location/"],
];

export default function NotFound() {
  const [old, setOld] = useState<{ name: string; to: string } | null>(null);
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("tbcode");
    const b = code ? BOARDS.find((x) => x.code === code) : undefined;
    if (b) setOld({ name: b.name, to: href(b) });
  }, []);

  return (
    <>
      <PageHero en="Not found" ghost="404"
        title={<>찾으시는 쪽이<br />여기에 없습니다.</>}
        desc={old
          ? <>예전 홈페이지의 <b>{old.name}</b> 주소로 들어오셨습니다. 새 자리로 옮겨 두었습니다.</>
          : <>주소가 바뀌었거나 없어진 쪽입니다. 아래에서 찾으시는 곳으로 가실 수 있습니다.</>}>
        <div className="flex flex-wrap gap-3">
          {old && <Link href={old.to} className="pill pill-orange !py-3">{old.name} 보러 가기 <ArrowUpRight size={16} /></Link>}
          <Link href="/" className="pill pill-ink !py-3">홈으로 <ArrowUpRight size={16} /></Link>
        </div>
      </PageHero>
      <Wrap className="pb-32">
        <ul className="grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
          {GUIDE.map(([t, h]) => (
            <li key={h}>
              <Link href={h} className="group flex items-center justify-between bg-canvas px-6 py-6 text-lg font-bold tracking-[-0.02em] transition-colors hover:bg-orange-light">
                {t}<ArrowUpRight className="opacity-30 transition-opacity group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      </Wrap>
    </>
  );
}
