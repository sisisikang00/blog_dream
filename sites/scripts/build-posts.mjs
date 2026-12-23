// content/<블로그>/*.md 를 읽어 src/generated/posts.json 으로 만듭니다. (빌드할 때 자동 실행)
import fs from "node:fs";
import path from "node:path";

const out = [];
const slugs = new Set();
for (const site of fs.readdirSync("content")) {
  const dir = path.join("content", site);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw new Error(`머리말이 없습니다: ${site}/${f}`);
    const meta = Object.fromEntries(
      m[1].split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()])
    );
    for (const k of ["title", "category", "excerpt", "date", "tags"])
      if (!meta[k]) throw new Error(`${k} 값이 없습니다: ${site}/${f}`);
    const slug = f.replace(/\.md$/, "");
    if (slugs.has(site + slug)) throw new Error(`주소가 겹칩니다: ${slug}`);
    slugs.add(site + slug);
    out.push({
      id: `${site}-${slug}`, slug, title: meta.title, excerpt: meta.excerpt, content: m[2].trim(),
      thumbnail: null, category: meta.category, tags: meta.tags.split(",").map((t) => t.trim()),
      published: meta.draft !== "true", created_at: meta.date, updated_at: meta.updated || meta.date, site_id: site,
    });
  }
}
fs.mkdirSync("src/generated", { recursive: true });
fs.writeFileSync("src/generated/posts.json", JSON.stringify(out));
console.log(`글 ${out.length}편`);
