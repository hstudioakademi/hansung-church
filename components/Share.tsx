"use client";
import Link from "next/link";
import { useState } from "react";
import { BASE } from "@/lib/boards";
import { shareAdd } from "@/lib/live";

const L = ({ children }: { children: React.ReactNode }) =>
  <span className="mb-2 block text-sm font-bold text-ink">{children}</span>;
const box = "h-12 w-full border border-[var(--hairline-strong)] bg-white px-4 text-[15px] outline-none focus:border-2 focus:border-orange";

export default function Share() {
  const [title, setTitle] = useState("");
  const [writer, setWriter] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [doneId, setDoneId] = useState(0);

  const save = async () => {
    setBusy(true); setMsg("");
    try {
      setDoneId(await shareAdd(title.trim(), writer.trim(), body.trim()));
      setTitle(""); setWriter(""); setBody("");
    } catch (e) { setMsg(e instanceof Error ? e.message : "올리지 못했습니다."); }
    setBusy(false);
  };

  if (doneId) return (
    <div className="mx-auto max-w-md px-6 pb-32 pt-44 text-center">
      <h1 className="h-display text-[clamp(1.8rem,4.5vw,2.6rem)]">나눠 주셔서 고맙습니다.</h1>
      <p className="mt-5 text-slate">은혜나눔에 바로 올라갔습니다.</p>
      <div className="mt-8 flex flex-col gap-3">
        <a href={`${BASE}/view/?id=${doneId}`} className="pill pill-ink justify-center">올린 글 보기</a>
        <Link href="/life/dawn-grace/" className="pill pill-line justify-center">은혜나눔 전체 보기</Link>
        <button onClick={() => setDoneId(0)} className="text-sm text-slate underline underline-offset-4">하나 더 쓰기</button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl px-6 pb-32 pt-44">
      <Link href="/life/dawn-grace/" className="mb-6 block text-sm text-slate underline underline-offset-4">← 은혜나눔</Link>
      <p className="eyebrow mb-5">은혜나눔</p>
      <h1 className="h-display text-[clamp(1.9rem,4.5vw,2.8rem)]">받은 은혜를<br />나눠 주세요.</h1>
      <p className="mt-6 text-slate">예배와 말씀에서 받은 은혜, 기도의 응답, 감사한 일을 적어 주세요. 올리시면 홈페이지에 바로 보입니다.</p>

      <div className="mt-10 space-y-6">
        <label className="block"><L>제목</L>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={box} maxLength={60} placeholder="예) 기도를 들어주신 하나님" /></label>
        <label className="block"><L>이름 <span className="font-medium text-slate">(비우면 「성도」로 올라갑니다)</span></L>
          <input value={writer} onChange={(e) => setWriter(e.target.value)} className={box} maxLength={20} placeholder="홍길동" /></label>
        <label className="block"><L>내용</L>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={14} maxLength={4000}
            className="w-full border border-[var(--hairline-strong)] bg-white p-4 text-[15px] leading-[1.9] outline-none focus:border-2 focus:border-orange"
            placeholder="편하게 적어 주세요." /></label>
        <p className="text-sm text-slate">인터넷 주소와 전화번호는 넣을 수 없습니다. 개인 연락처나 다른 분의 이야기는 적지 말아 주세요.</p>
        {msg && <p className="text-sm font-bold text-orange">{msg}</p>}
        <button onClick={save} disabled={busy || title.trim().length < 2 || body.trim().length < 10}
          className="pill pill-ink w-full justify-center disabled:opacity-40">{busy ? "올리는 중…" : "나누기"}</button>
      </div>
    </div>
  );
}
