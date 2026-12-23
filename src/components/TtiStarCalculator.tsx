"use client";

import { useMemo, useState } from "react";
import ipchunData from "../../data/ipchun.json";
import ingressData from "../../data/ingress.json";

type YearInfo = { ipchun: string; seollal: string; ganji: string; hanja: string; animal: string };
const IPCHUN = ipchunData as Record<string, YearInfo>;
/**
 * data/ingress.json 은 용량을 줄이려고 { signs: [12개 이름], years: { "2027": ["01201630", ...] } } 모양으로 저장돼 있습니다.
 * 시각은 "MMDDHHmm"(한국 시각)이고, 1월 물병자리부터 12월 염소자리까지 순서입니다.
 * 여기서 연도별 [별자리 이름, "YYYY-MM-DDTHH:mm"] 목록으로 풀어서 씁니다.
 */
const INGRESS_RAW = ingressData as { signs: string[]; years: Record<string, string[]> };
const INGRESS: Record<string, [string, string][]> = Object.fromEntries(
  Object.entries(INGRESS_RAW.years).map(([y, list]) => [
    y,
    list.map((s, i): [string, string] => [
      INGRESS_RAW.signs[i],
      `${y}-${s.slice(0, 2)}-${s.slice(2, 4)}T${s.slice(4, 6)}:${s.slice(6, 8)}`,
    ]),
  ]),
);

const MIN_YEAR = 1931;
const MAX_YEAR = 2040;

/** "2027-02-04T10:46" 같은 문자열을 분 단위 숫자로 바꿔 비교에 씁니다. (모두 한국 시각) */
function toKey(iso: string): number {
  const [d, t = "00:00"] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm] = t.split(":").map(Number);
  return Date.UTC(y, m - 1, day, hh, mm) / 60000;
}

function pretty(iso: string): string {
  const [d, t] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  return t ? `${y}년 ${m}월 ${day}일 ${t}` : `${y}년 ${m}월 ${day}일`;
}

/** 1954-03-21 ~ 1961-08-09 에는 한국 표준시가 UTC+8:30 이었으므로, 당시 시계 시각에 30분을 더해 지금 기준(UTC+9)으로 맞춥니다. */
function isUtc830(date: string): boolean {
  return date >= "1954-03-21" && date <= "1961-08-09";
}

interface Result {
  error?: string;
  tti?: { animal: string; ganji: string; hanja: string; ipchun: string; ambiguous?: { before: string; after: string } };
  seollalAnimal?: { animal: string; seollal: string };
  star?: { name: string; ambiguous?: { before: string; after: string; at: string } };
  shifted?: boolean;
}

function calculate(date: string, time: string): Result {
  if (!date) return {};
  const year = Number(date.slice(0, 4));
  if (!(year >= MIN_YEAR && year <= MAX_YEAR)) {
    return { error: `${MIN_YEAR}년부터 ${MAX_YEAR}년 사이 날짜를 넣어 주세요.` };
  }
  const hasTime = Boolean(time);
  let key = toKey(`${date}T${time || "00:00"}`);
  const shifted = hasTime && isUtc830(date);
  if (shifted) key += 30;

  const dayStart = toKey(`${date}T00:00`);
  const dayEnd = dayStart + 24 * 60 - 1;

  // 띠: 그해 입춘 시각 전이면 전년도 띠
  const cur = IPCHUN[String(year)];
  const prev = IPCHUN[String(year - 1)];
  const ipKey = toKey(cur.ipchun);
  let tti: Result["tti"];
  if (!hasTime && ipKey > dayStart && ipKey <= dayEnd) {
    tti = {
      animal: cur.animal,
      ganji: cur.ganji,
      hanja: cur.hanja,
      ipchun: cur.ipchun,
      ambiguous: { before: `${prev.animal}띠(${prev.ganji})`, after: `${cur.animal}띠(${cur.ganji})` },
    };
  } else {
    const y = (hasTime ? key : dayStart) < ipKey ? prev : cur;
    tti = { animal: y.animal, ganji: y.ganji, hanja: y.hanja, ipchun: cur.ipchun };
  }

  // 참고: 설날(음력 1월 1일) 기준으로 셀 때
  const sKey = toKey(`${cur.seollal}T00:00`);
  const sy = dayStart < sKey ? prev : cur;
  const seollalAnimal = { animal: sy.animal, seollal: cur.seollal };

  // 별자리: 그해 경계 시각 목록 + 전년도 염소자리 시작
  const bounds: [string, string][] = [
    INGRESS[String(year - 1)][11],
    ...INGRESS[String(year)],
  ];
  let idx = 0;
  const probe = hasTime ? key : dayStart;
  for (let i = 0; i < bounds.length; i++) {
    if (toKey(bounds[i][1]) <= probe) idx = i;
  }
  let star: Result["star"] = { name: bounds[idx][0] };
  if (!hasTime) {
    const next = bounds[idx + 1];
    if (next && toKey(next[1]) > dayStart && toKey(next[1]) <= dayEnd) {
      star = { name: bounds[idx][0], ambiguous: { before: bounds[idx][0], after: next[0], at: next[1] } };
    }
  }

  return { tti, seollalAnimal, star, shifted };
}

export function TtiStarCalculator() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const r = useMemo(() => calculate(date, time), [date, time]);

  return (
    <div className="space-y-6">
      <form
        className="grid grid-cols-1 gap-4 border border-line bg-soft p-5 sm:grid-cols-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="block text-sm font-bold text-ink">
          태어난 날짜 (양력)
          <input
            type="date"
            min={`${MIN_YEAR}-01-01`}
            max={`${MAX_YEAR}-12-31`}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 block w-full border border-line bg-white px-3 py-2 text-base font-normal"
          />
        </label>
        <label className="block text-sm font-bold text-ink">
          태어난 시각 (모르면 비워 두세요)
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 block w-full border border-line bg-white px-3 py-2 text-base font-normal"
          />
        </label>
        <p className="text-xs leading-5 text-sub sm:col-span-2">
          입력한 값은 이 화면 안에서만 계산하고 어디에도 보내거나 저장하지 않습니다.
        </p>
      </form>

      {r.error && <p className="border border-accent p-4 text-sm text-accent">{r.error}</p>}

      {r.tti && r.star && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <section className="border border-line p-5" aria-live="polite">
            <h2 className="text-sm font-bold text-sub">띠 (입춘 기준)</h2>
            {r.tti.ambiguous ? (
              <>
                <p className="mt-1 text-2xl font-black text-ink">시각에 따라 달라요</p>
                <p className="mt-2 text-sm leading-6">
                  이날 {pretty(r.tti.ipchun).slice(-5)}에 입춘이 들었습니다. 그 전에 태어났으면{" "}
                  <strong>{r.tti.ambiguous.before}</strong>, 그 뒤면{" "}
                  <strong>{r.tti.ambiguous.after}</strong>입니다. 태어난 시각을 넣으면 하나로
                  알려 드려요.
                </p>
              </>
            ) : (
              <>
                <p className="mt-1 text-2xl font-black text-ink">
                  {r.tti.animal}띠 · {r.tti.ganji}년({r.tti.hanja})
                </p>
                <p className="mt-2 text-sm leading-6 text-sub">
                  그해 입춘: {pretty(r.tti.ipchun)} (한국 시각)
                </p>
              </>
            )}
            {r.seollalAnimal && (
              <p className="mt-3 border-t border-line pt-3 text-xs leading-5 text-sub">
                참고로 설날({pretty(r.seollalAnimal.seollal)})을 기준으로 세면{" "}
                {r.seollalAnimal.animal}띠입니다. 사주에서는 입춘을 기준으로 씁니다.
              </p>
            )}
          </section>

          <section className="border border-line p-5" aria-live="polite">
            <h2 className="text-sm font-bold text-sub">별자리 (태양 별자리)</h2>
            {r.star.ambiguous ? (
              <>
                <p className="mt-1 text-2xl font-black text-ink">시각에 따라 달라요</p>
                <p className="mt-2 text-sm leading-6">
                  이날 {pretty(r.star.ambiguous.at).slice(-5)}에 태양이{" "}
                  {r.star.ambiguous.after}로 넘어갔습니다. 그 전이면{" "}
                  <strong>{r.star.ambiguous.before}</strong>, 그 뒤면{" "}
                  <strong>{r.star.ambiguous.after}</strong>입니다.
                </p>
              </>
            ) : (
              <p className="mt-1 text-2xl font-black text-ink">{r.star.name}</p>
            )}
            <p className="mt-3 border-t border-line pt-3 text-xs leading-5 text-sub">
              잡지나 앱에 나오는 별자리 날짜표는 해마다 같은 날짜를 쓰지만, 실제 경계는 해마다
              하루쯤 오갑니다. 여기서는 태어난 해의 실제 경계 시각으로 계산합니다.
            </p>
          </section>
        </div>
      )}

      {r.shifted && (
        <p className="border border-line bg-soft p-4 text-xs leading-5 text-sub">
          1954년 3월 21일부터 1961년 8월 9일까지는 한국 표준시가 지금보다 30분 늦었습니다(UTC+8:30).
          그래서 입력한 시각에 30분을 더해 지금 기준으로 맞춘 뒤 계산했습니다.
        </p>
      )}
    </div>
  );
}
