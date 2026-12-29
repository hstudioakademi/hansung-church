import Link from "next/link";
import PageHero, { Wrap } from "@/components/PageHero";
import { ArrowUpRight } from "@/components/Icons";
import { asset, site, board, href, cover, fmtDate, BOARDS } from "@/lib/data";
import { MINISTRIES } from "@/lib/ministries";

export const metadata = { title: "부서 소개" };


/** 보직 한 조각이 그 부서 낱말로 시작할 때만 담당으로 본다.
 *  쉼표로 나누고 앞의 교구 번호는 뗀다. 「영어예배부」가 「예배부」에, 「차세대새가족부」가 「새가족」에 걸리지 않게. */
const holds = (role: string, roles: string[]) =>
  role.split(",").some((part) => {
    const t = part.trim().replace(/^\d+/, "");
    return roles.some((r) => t.startsWith(r));
  });

export default function Page() {
  const s = site();
  const rows = Object.values(s.worship).flat();
  const staff = s.pastors.flatMap((g) => g.members).filter((m) => !/원로목사|담임목사/.test(m.name));
  const photoMeta = BOARDS.find((b) => b.slug === "notice")!;
  const darakMeta = BOARDS.find((b) => b.slug === "darak")!;
  const darak = board("darak").posts;
  const photoOf = (ph?: { seq: number; i: number }) => {
    if (!ph) return null;
    const p = board("notice").posts.find((x) => x.seq === ph.seq);
    const img = p?.images[ph.i] ?? p?.images[0];
    return p && img ? { src: asset(img), title: p.title.replace(/\(\d+\)$/, "").trim(), href: href(photoMeta, p.seq) } : null;
  };
  return (
    <>
      <PageHero en="Ministries" ghost="TOGETHER" crumbs={[["교회안내", "/about/"], ["부서 소개", "/ministries/"]]}
        title={<>모든 세대,<br /><span className="hl">모든 자리</span>.</>}
        desc="한성교회에는 나이와 삶의 자리에 맞는 예배와 공동체가 있습니다. 관심 있는 부서를 골라 보세요." />

      {/* Elevation식 탭: 화면 위에 붙는 부서 바로가기 */}
      <nav aria-label="부서 바로가기" className="sticky top-[84px] z-20 border-y border-ink bg-canvas/95 backdrop-blur sm:top-[92px]">
        <ul className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-6 py-2 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
          {MINISTRIES.map((m) => (
            <li key={m.id}><a href={`#${m.id}`} className="block whitespace-nowrap px-4 py-2 text-[14px] font-bold hover:bg-orange-light">{m.name}</a></li>
          ))}
        </ul>
      </nav>

      <Wrap className="space-y-28 py-24">
        {MINISTRIES.map((m, i) => {
          const w = rows.filter(([n]) => m.worship(n));
          const people = staff.filter((p) => holds(p.role, m.roles));
          return (
            <section key={m.id} id={m.id} className="scroll-mt-40" aria-labelledby={`${m.id}-t`}>
              {/* Elevation의 부서 배너 → 도도식 대형 타이포 블록 */}
              <div className={`relative mb-12 overflow-hidden border-2 border-ink px-6 py-12 sm:px-10 sm:py-16 ${i % 2 ? "bg-ink text-canvas" : "bg-orange-light text-ink"}`} data-reveal>
                <p className="pointer-events-none absolute -bottom-6 -right-2 select-none whitespace-nowrap text-[clamp(4rem,13vw,11rem)] leading-none tracking-[-0.06em] opacity-15" style={{ fontFamily: "var(--font-display)" }} aria-hidden="true">{m.en.toUpperCase()}</p>
                <p className={`eyebrow mb-5 ${i % 2 ? "" : "[&::before]:bg-ink"}`}>{String(i + 1).padStart(2, "0")} · {m.en}</p>
                <h2 id={`${m.id}-t`} className="h-display text-[clamp(2.4rem,6vw,5.4rem)]">{m.name}</h2>
                <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${i % 2 ? "text-canvas/80" : "text-ink/80"}`}>{m.tagline}</p>
              </div>

              {m.depts && (
                <ul className="mb-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {m.depts.map((d) => {
                    const ph = photoOf(d.photo);
                    const times = rows.filter(([n]) => d.match.test(n));
                    return (
                      <li key={d.name} className="group flex flex-col border border-ink bg-white" data-reveal>
                        {ph ? (
                          <Link href={ph.href} className="block aspect-[4/3] overflow-hidden border-b border-ink bg-ghost" title={`사진: ${ph.title}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={ph.src} alt={`${d.name} — ${ph.title}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          </Link>
                        ) : (
                          <div className="grid aspect-[4/3] place-items-center border-b border-ink bg-orange-light px-4 text-center">
                            <span className="h-section text-[clamp(1.4rem,2.2vw,1.9rem)]">{d.name}</span>
                          </div>
                        )}
                        <div className="flex flex-1 flex-col p-5">
                          <p className="text-xl font-bold tracking-[-0.03em]">{d.name}{d.age && <span className="ml-2 text-[13px] font-bold text-slate">{d.age}</span>}</p>
                          <ul className="mt-3 flex-1 space-y-1 text-[14px] text-charcoal">
                            {times.map(([n, t, p]) => <li key={n}><b className="tabular-nums">{t.replace(/^주일\s/, "주일 ")}</b> · {p}</li>)}
                          </ul>
                          {ph && <Link href={ph.href} className="mt-4 truncate text-[12px] text-slate underline-offset-2 hover:underline">사진 · {ph.title}</Link>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
                <div data-reveal>
                  <h3 className="mb-4 text-[12px] font-bold uppercase tracking-[0.18em]">예배 시간과 장소</h3>
                  {w.length ? (
                    <table className="w-full border-t-2 border-ink text-left">
                      <tbody>
                        {w.map(([n, t, p]) => (
                          <tr key={n} className="border-b border-ink/30">
                            <th scope="row" className="py-4 pr-3 font-bold">{n}</th>
                            <td className="py-4 pr-3 font-bold tabular-nums">{t}</td>
                            <td className="hidden py-4 text-slate sm:table-cell">{p}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : <p className="border-t-2 border-ink pt-4 text-slate">부서 모임 안내는 교회 사무실(02-2603-7200)로 문의해 주세요.</p>}
                  <div className="mt-8 flex flex-wrap gap-2">
                    {m.links.map(([t, h]) => h.startsWith("http")
                      ? <a key={h} href={h} target="_blank" rel="noopener" className="pill pill-line !py-2.5 text-[13px]">{t} <ArrowUpRight size={14} /></a>
                      : <Link key={h} href={h} className="pill pill-line !py-2.5 text-[13px]">{t} <ArrowUpRight size={14} /></Link>)}
                  </div>
                </div>
                {people.length > 0 && (
                  <div data-reveal>
                    <h3 className="mb-4 text-[12px] font-bold uppercase tracking-[0.18em]">섬기는 교역자</h3>
                    <ul className="grid grid-cols-2 gap-4 border-t-2 border-ink pt-6 sm:grid-cols-3">
                      {people.map((p) => (
                        <li key={p.name + p.photo} className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={asset(p.photo)} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full border border-ink object-cover object-top" />
                          <span className="min-w-0"><span className="block truncate font-bold">{p.name}</span><span className="block text-[12px] leading-snug text-slate">{p.role}</span></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {m.id === "adult" && darak.length > 0 && (
                <div className="mt-14" data-reveal>
                  <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t-2 border-ink pt-8">
                    <div>
                      <h3 className="h-section text-[clamp(1.6rem,2.6vw,2.2rem)]">다락방 교안</h3>
                      <p className="mt-2 text-slate">이번 주 다락방에서 나눌 본문과 질문입니다 · {darak.length}건</p>
                    </div>
                    <Link href={href(darakMeta)} className="pill pill-line !py-2.5 text-sm">교안 전체 보기 <ArrowUpRight size={15} /></Link>
                  </div>
                  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {darak.slice(0, 4).map((p) => {
                      const c = cover(p);
                      return (
                        <li key={p.seq}>
                          <Link href={href(darakMeta, p.seq)} className="group block">
                            <div className="relative mb-4 aspect-[4/5] overflow-hidden border border-ink bg-ghost">
                              {c ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={asset(c)} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                              ) : (
                                <span className="grid h-full place-items-center px-4 text-center text-[13px] font-bold text-slate">교안 내려받기</span>
                              )}
                            </div>
                            <p className="text-[12px] font-bold tabular-nums text-slate">{fmtDate(p.date)}</p>
                            <p className="mt-1 font-bold leading-snug group-hover:underline">{p.title}</p>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </Wrap>
    </>
  );
}
