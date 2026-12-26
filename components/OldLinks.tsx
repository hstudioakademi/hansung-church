"use client";
import { useEffect } from "react";
import { BOARDS } from "@/lib/boards";

// 검색에 남아 있는 예전 홈페이지 주소(/html/main.asp, /EZ/rb/board.asp?tbcode=…)로 들어오면
// 404를 보여 주지 않고 새 자리로 바로 보낸다.
export default function OldLinks() {
  useEffect(() => {
    const { pathname, search } = window.location;
    if (!/\.asp$/i.test(pathname)) return;
    const code = new URLSearchParams(search).get("tbcode");
    const b = code ? BOARDS.find((x) => x.code === code) : undefined;
    window.location.replace(b ? `/${b.section}/${b.slug}/` : "/");
  }, []);
  return null;
}
