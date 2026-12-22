// @ts-nocheck
// 꿈 소재 그림과 짧은 제목으로 썸네일(1200x675)을 만듭니다. 외부 사진을 쓰지 않습니다.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCENES = JSON.parse(fs.readFileSync(path.join(process.cwd(), "scripts/scenes.json"), "utf8"));
const FONT = path.join(process.cwd(), "node_modules/pretendard/dist/public/static/Pretendard-Black.otf");
const BADGE = { taemong: ["태몽", "#d9485f", "#fff"], gilmong: ["길몽", "#ffd84d", "#4a2a00"], hyungmong: ["흉몽", "#8f7bff", "#140f33"] };
/** 소재가 그려진 그림이 있으면 쓰고, 없으면 분류별 달밤 그림을 씁니다. */
const MOTIFS = [[/복숭아/, "peach"], [/뱀|구렁이/, "snake"], [/해가 (떠|뜨)|일출/, "sun"], [/돼지/, "pig"], [/^이가? 빠|이빨|치아/, "tooth"], [/흙탕물|홍수/, "water"]];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** 키워드에서 "해몽, 풀이, 의미" 같은 검색용 꼬리를 떼고 두 줄로 나눕니다. */
export function titleLines(keyword) {
  let t = keyword.replace(/\s*(길몽|흉몽)?\s*(해몽|풀이|의미)$/, "").trim();
  if (/꿈이 길몽이라는$/.test(t)) t = t.replace(/꿈이 길몽이라는$/, "꿈");
  const words = t.split(/\s+/);
  let best = [t, ""], diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
    if (Math.abs(a.length - b.length) < diff) { diff = Math.abs(a.length - b.length); best = [a, b]; }
  }
  return best;
}

export function renderThumb(keyword, category, outFile) {
  const chrome = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
  if (!chrome) throw new Error("크롬을 찾지 못했습니다.");
  if (!fs.existsSync(FONT)) throw new Error("한글 글꼴이 없습니다.");
  const scene = SCENES[MOTIFS.find(([re]) => re.test(keyword))?.[1] ?? category];
  const [label, bg, fg] = BADGE[category];
  const lines = titleLines(keyword);
  const size = Math.min(92, Math.floor(560 / Math.max(...lines.map((l) => l.length)) / 0.86));
  const html = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:P;src:url("${pathToFileURL(FONT).href}")}body{margin:0;overflow:hidden}text{font-family:P;font-weight:900}</style><svg width="1200" height="675" viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="675" fill="${scene.bg}"/>${scene.art}<rect x="70" y="64" width="176" height="88" rx="16" fill="${bg}"/><text x="158" y="127" text-anchor="middle" font-size="56" fill="${fg}">${label}</text>${lines.map((l, i) => `<text x="70" y="${176 + size + i * size * 1.17}" font-size="${size}" letter-spacing="-3" fill="${scene.ink}">${esc(l)}</text>`).join("")}</svg>`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "thumb-"));
  fs.writeFileSync(path.join(dir, "t.html"), html);
  execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--window-size=1200,675", `--screenshot=${path.resolve(outFile)}`, pathToFileURL(path.join(dir, "t.html")).href], { stdio: "ignore", timeout: 60000 });
  fs.rmSync(dir, { recursive: true, force: true });
  if (!fs.existsSync(outFile)) throw new Error("썸네일이 만들어지지 않았습니다.");
}
