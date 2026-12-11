import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeContent } from "../src/lib/normalize-content";
import { CATEGORIES } from "../src/lib/categories";
import { SITE_ID } from "../src/lib/site";

interface KeywordEntry {
  id: number;
  /** categories.ts 의 slug (예: "animals") */
  category: string;
  keyword: string;
  status: "pending" | "done";
}

interface GeneratedArticle {
  title: string;
  metaDescription: string;
  tags: string[];
  content: string;
}

const ROOT_DIR = process.cwd();
const KEYWORDS_FILE = path.join(ROOT_DIR, "data", "keywords.json");
const MAX_ATTEMPTS = 3;

/** 장담·단정·진단처럼 정보 사이트에 어울리지 않는 표현. 하나라도 있으면 다시 쓰게 합니다. */
const BANNED_PHRASES = [
  "100%",
  "틀림없이",
  "무조건",
  "로또 당첨",
  "당첨됩니다",
  "당첨된다",
  "병에 걸",
  "암에 걸",
  "우울증입니다",
  "죽게 됩니다",
  "불행해집니다",
];

/** .env 파일이 있으면 읽어서 process.env에 넣습니다. (이미 설정된 값은 덮어쓰지 않음) */
function loadEnvFile(): void {
  const filePath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx < 1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key] && val) process.env[key] = val;
  }
}

function slugifyKorean(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveCategorySlug(value: string): string {
  const v = value.trim();
  const found = CATEGORIES.find((c) => c.slug === v || c.name === v);
  return found ? found.slug : CATEGORIES[0].slug;
}

const SYSTEM_PROMPT = `
너는 꿈 해몽 정보 사이트 '꿈풀이 사전'의 수석 에디터다.
주어진 꿈 키워드 하나에 대해, 전통 해몽과 심리학적 해석을 구분해서 정리한 정보성 글을 쓴다.

[핵심 원칙]
- 해몽에는 정답이 없다. 의미를 단정하지 말고 "전통 해몽에서는 ~로 풀이하는 경우가 많다", "심리학에서는 ~로 보는 시각이 있다"처럼 어떤 관점의 풀이인지 구분해서 쓴다.
- 미래·재물·건강·연애의 결과를 장담하지 않는다. 다음 표현은 쓰지 않는다: 100%, 틀림없이, 무조건, 당첨됩니다, 병에 걸린다, 죽게 된다, 불행해진다.
- 존재를 확인할 수 없는 책 이름·학자 이름·연구·통계·조사 결과를 지어내지 않는다. 출처를 밝히고 싶으면 "전통적으로", "일반적으로 알려진 풀이" 같은 표현만 쓴다.
- 질병이나 정신 건강 상태를 진단하는 표현을 쓰지 않는다.
- "제가 꿈을 꿨는데" 같은 글쓴이의 경험담, 가짜 후기, 가짜 댓글을 쓰지 않는다.
- 같은 소재라도 장면이 달라지면 풀이가 달라진다는 점을 구체적으로 보여 준다. 장면은 서로 겹치지 않게 나눈다.

[본문(content) 구조 — 반드시 지킨다]
1) 도입부 (첫 ## 앞): 180~250자, 2~3문장. 어떤 꿈인지, 전통 해몽과 심리 해석이 크게 어떻게 다른지 한눈에 요약한다.
2) ## 1. 전통 해몽으로 본 (소재): 300~400자.
3) ## 2. 심리학적 관점에서 본 (소재): 300~400자.
4) ## 3. 장면별로 달라지는 해석: 도입 1~2문장 + 마크다운 표 1개. 표 열은 "장면 | 전통 해몽 | 심리적 의미", 행은 4~6개. 표 앞뒤로 빈 줄을 둔다.
5) ## 4. 꿈에서 깬 뒤 돌아볼 점: "- "로 시작하는 목록 3~4개. 현실에서 스스로 확인해 볼 질문 형태로 쓴다.
6) ## Q&A: 자주 묻는 질문: **Q. 질문** 한 줄 + 바로 다음 줄에 답변. 2~3개.
- content 전체는 공백 포함 1,800~2,400자.
- 본문에 # (H1)은 넣지 않는다. 이미지 마크다운도 넣지 않는다.
- 소제목(##) 다음에는 빈 줄을 둔다. 한 문단은 2~3문장으로 끊고 문단 사이에 빈 줄을 둔다.
- 굵은 글씨(**)는 핵심 표현에만 쓰고 한 문단에 2개 이하로 쓴다.

[title / metaDescription / tags]
- title: 25~45자. 꿈 소재를 앞쪽에 두고 "해몽"과 "의미"를 자연스럽게 넣는다. 낚시성 표현과 특수문자 남발 금지.
- metaDescription: 110~150자 한 문단.
- tags: 3~5개. 소재와 관련된 한국어 단어.

[문체]
- 평범하고 정확한 한국어. 보고서체·홍보문·번역투를 피한다.
- 다음 수식어는 쓰지 않는다: 일품, 훌륭한, 탁월한, 뛰어난, 완벽한, 최적의, 독보적인, 매력적인, 신비로운, 오묘한.

[출력 형식]
반드시 순수 JSON 객체 하나만 출력한다. 앞뒤에 설명이나 코드펜스를 붙이지 않는다.
{
  "title": "string",
  "metaDescription": "string",
  "tags": ["태그1", "태그2", "태그3"],
  "content": "마크다운 본문 (줄바꿈은 \\n)"
}
`.trim();

function parseJsonResponse(raw: string): GeneratedArticle {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  const slice = first !== -1 && last > first ? cleaned.slice(first, last + 1) : cleaned;
  const parsed = JSON.parse(slice) as Partial<GeneratedArticle>;

  if (!parsed.title || !parsed.content) {
    throw new Error("EXAONE JSON 응답에 title 또는 content가 없습니다.");
  }

  const content = normalizeContent(String(parsed.content).replace(/^#\s+/gm, "## "));
  return {
    title: String(parsed.title).trim(),
    metaDescription:
      String(parsed.metaDescription || "").trim() ||
      content.replace(/[#*`>\-\[\]()|]/g, "").slice(0, 140).trim(),
    tags: Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).trim().replace(/^#/, "")).filter(Boolean).slice(0, 5)
      : [],
    content,
  };
}

/** 글이 기준에 못 미치면 사유를 돌려주고, 통과하면 null 을 돌려줍니다. */
function validateArticle(article: GeneratedArticle): string | null {
  const length = article.content.replace(/\s+/g, "").length;
  if (length < 1400) return `본문이 너무 짧습니다 (공백 제외 ${length}자)`;

  const h2Count = (article.content.match(/^##\s+/gm) || []).length;
  if (h2Count < 5) return `소제목(##)이 부족합니다 (${h2Count}개)`;
  if (!/^##\s*Q&A/im.test(article.content)) return "Q&A 섹션이 없습니다";
  if (!/^\s*\|.*\|\s*$/m.test(article.content)) return "장면별 비교 표가 없습니다";

  const text = `${article.title}\n${article.content}`;
  const hit = BANNED_PHRASES.find((p) => text.includes(p));
  if (hit) return `금지 표현이 들어 있습니다: "${hit}"`;

  if (article.title.length < 15 || article.title.length > 60) {
    return `제목 길이가 맞지 않습니다 (${article.title.length}자)`;
  }
  return null;
}

async function generateArticleWithExaone(entry: KeywordEntry): Promise<GeneratedArticle> {
  const apiKey = process.env.EXAONE_API_KEY?.trim();
  const baseUrl = (process.env.EXAONE_BASE_URL?.trim() || "https://api.exaone.ai/v1").replace(
    /\/+$/,
    ""
  );
  const model = process.env.EXAONE_MODEL?.trim() || "k-exaone_v2.5";
  if (!apiKey) throw new Error("EXAONE_API_KEY 환경변수가 설정되어 있지 않습니다.");

  const categoryName = CATEGORIES.find((c) => c.slug === entry.category)?.name ?? entry.category;
  const userPrompt = [
    `카테고리: ${categoryName}`,
    `핵심 키워드: ${entry.keyword}`,
    "위 꿈 키워드로 '꿈풀이 사전' 기준에 맞는 글을 JSON으로 작성해 주세요.",
    "본문 구조(도입부 + ## 1. ~ ## 4. + ## Q&A)와 장면별 비교 표 1개, 공백 포함 1,800~2,400자를 지켜 주세요.",
  ].join("\n");

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    signal: AbortSignal.timeout(5 * 60 * 1000),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 8192,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`EXAONE API 호출 실패 (HTTP ${res.status})`);

  const json = (await res.json()) as {
    choices?: Array<{ finish_reason?: string; message?: { content?: string | null } }>;
  };
  const choice = json?.choices?.[0];
  const rawText = choice?.message?.content?.trim();
  if (!rawText) {
    throw new Error(
      `EXAONE 응답이 비어 있습니다. (finish_reason=${choice?.finish_reason ?? "unknown"})`
    );
  }
  return parseJsonResponse(rawText);
}

async function generateValidArticle(entry: KeywordEntry): Promise<GeneratedArticle> {
  let lastReason = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    console.log(`[auto-post] EXAONE 글 생성 중... (시도 ${attempt}/${MAX_ATTEMPTS})`);
    try {
      const article = await generateArticleWithExaone(entry);
      const reason = validateArticle(article);
      if (!reason) return article;
      lastReason = reason;
      console.warn(`[auto-post] 품질 검사 탈락: ${reason}`);
    } catch (err) {
      lastReason = err instanceof Error ? err.message : String(err);
      console.warn(`[auto-post] 생성 실패: ${lastReason}`);
    }
  }
  throw new Error(`글 생성에 ${MAX_ATTEMPTS}번 실패했습니다. 마지막 사유: ${lastReason}`);
}

async function ensureUniqueSlug(supabase: SupabaseClient, baseSlug: string): Promise<string> {
  const normalized = baseSlug || `dream-${Date.now()}`;
  const { data, error } = await supabase
    .from("posts")
    .select("slug")
    .eq("slug", normalized)
    .maybeSingle();
  if (error) throw new Error(`slug 확인 실패: ${error.message.slice(0, 200)}`);
  if (!data) return normalized;
  return `${normalized}-${Date.now().toString().slice(-4)}`;
}

async function main() {
  loadEnvFile();
  const isDryRun = process.argv.includes("--dry-run");

  if (!fs.existsSync(KEYWORDS_FILE)) {
    throw new Error(`키워드 파일을 찾을 수 없습니다: ${KEYWORDS_FILE}`);
  }
  const keywords = JSON.parse(fs.readFileSync(KEYWORDS_FILE, "utf8")) as KeywordEntry[];
  const target = keywords.find((item) => item.status === "pending");
  if (!target) {
    console.log("[auto-post] 처리할 pending 키워드가 없습니다. 종료합니다.");
    return;
  }

  const categorySlug = resolveCategorySlug(target.category);
  console.log(`[auto-post] 선택된 키워드 (#${target.id}): [${categorySlug}] ${target.keyword}`);

  const article = await generateValidArticle(target);
  console.log(
    `[auto-post] 글 생성 완료 — 제목 ${article.title.length}자, 본문 ${article.content.length}자`
  );

  if (isDryRun) {
    console.log("[auto-post] --dry-run: 저장과 keywords.json 갱신을 건너뜁니다.");
    console.log(
      JSON.stringify(
        {
          site_id: SITE_ID,
          slug: slugifyKorean(article.title),
          category: categorySlug,
          title: article.title,
          excerpt: article.metaDescription,
          tags: article.tags,
          content: article.content,
        },
        null,
        2
      )
    );
    return;
  }

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!rawUrl || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY가 없습니다.");
  }
  let supabaseUrl = rawUrl;
  try {
    supabaseUrl = new URL(rawUrl).origin;
  } catch {
    // 형식이 이상하면 원본을 그대로 사용
  }
  const supabase = createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const slug = await ensureUniqueSlug(supabase, slugifyKorean(article.title));

  const { data: inserted, error: insertError } = await supabase
    .from("posts")
    .insert({
      site_id: SITE_ID,
      slug,
      title: article.title,
      excerpt: article.metaDescription,
      content: article.content,
      thumbnail: null,
      category: categorySlug,
      tags: article.tags,
      published: true,
    })
    .select("id, slug")
    .single();

  if (insertError) {
    throw new Error(`Supabase posts 저장 실패: ${insertError.message.slice(0, 300)}`);
  }

  target.status = "done";
  fs.writeFileSync(KEYWORDS_FILE, `${JSON.stringify(keywords, null, 2)}\n`, "utf8");
  console.log(
    `[auto-post] 발행 완료! post_id=${inserted.id}, slug=${inserted.slug}, keywords.json #${target.id} -> done`
  );
}

main().catch((err) => {
  console.error("[auto-post] 오류 발생:", err instanceof Error ? err.message : err);
  process.exit(1);
});
