import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeContent } from "../src/lib/normalize-content";
import { CATEGORIES } from "../src/lib/categories";
import { renderThumb } from "./thumb";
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
const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "blog-images";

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

const CATEGORY_GUIDE: Record<string, string> = {
  taemong: [
    "이 글은 '태몽' 글이다. 태몽은 임신 전후에 꾸는 꿈을 아이와 연결해 풀이하는 전통 풍습이다.",
    "- 아이의 성별·성격·장래·건강을 알려 주는 것처럼 쓰지 않는다. 전통에서 그렇게 풀이해 왔다는 사실은 쓸 수 있지만 근거가 있는 방법이 아니라는 점을 분명히 한다.",
    "- 임신 중인 독자가 읽는다고 생각하고, 불안을 키우는 표현을 쓰지 않는다.",
  ].join("\n"),
  gilmong: [
    "이 글은 '길몽' 글이다. 길몽은 전통에서 좋은 일의 징조로 풀이해 온 꿈이다.",
    "- 좋은 결과를 장담하지 않는다. 길몽이라는 풀이가 어떤 상징에서 나왔는지, 심리적으로는 어떤 기대나 욕구와 이어지는지 설명한다.",
    "- 재물·합격·당첨처럼 결과를 약속하는 표현을 쓰지 않는다.",
  ].join("\n"),
  hyungmong: [
    "이 글은 '흉몽' 글이다. 흉몽은 전통에서 조심하라는 뜻으로 풀이해 온 꿈이다.",
    "- 나쁜 일이 생긴다고 단정하거나 독자를 겁주지 않는다. 같은 꿈을 반대로 길몽으로 풀이하는 전통도 있다면 함께 소개한다.",
    "- 전통에서 흉몽을 꾼 뒤 마음을 가다듬던 방식이나, 심리적으로 불안이 꿈에 나타나는 경우를 차분하게 설명한다.",
  ].join("\n"),
};

const SYSTEM_PROMPT = `
너는 꿈 풀이 정보 사이트 '태몽·길몽·흉몽 사전'의 수석 에디터다.
주어진 꿈 키워드 하나에 대해, 전통 해몽과 심리학적 해석을 구분해서 정리한 정보성 글을 쓴다.

[핵심 원칙]
- 해몽에는 정답이 없다. 의미를 단정하지 말고 "전통 해몽에서는 ~로 풀이하는 경우가 많다", "심리학에서는 ~로 보는 시각이 있다"처럼 어떤 관점의 풀이인지 구분해서 쓴다.
- 미래·재물·건강·연애·임신과 출산의 결과를 장담하지 않는다. 다음 표현은 쓰지 않는다: 100%, 틀림없이, 무조건, 당첨됩니다, 병에 걸린다, 죽게 된다, 불행해진다.
- 존재를 확인할 수 없는 책 이름·학자 이름·연구·통계·조사 결과를 지어내지 않는다. 출처를 밝히고 싶으면 "전통적으로", "일반적으로 알려진 풀이" 같은 표현만 쓴다.
- 질병이나 정신 건강 상태를 진단하는 표현을 쓰지 않는다.
- "제가 꿈을 꿨는데" 같은 글쓴이의 경험담, 가짜 후기, 가짜 댓글을 쓰지 않는다.
- 같은 소재라도 장면이 달라지면 풀이가 달라진다는 점을 구체적으로 보여 준다. 장면은 서로 겹치지 않게 나눈다.

[본문(content) 구조 - 반드시 지킨다]
1) 도입부 (첫 ## 앞): 180~250자, 2~3문장. 어떤 꿈인지, 전통 해몽과 심리 해석이 크게 어떻게 다른지 한눈에 요약한다.
2) ## 1. 전통 해몽으로 본 {꿈 소재}: 300~400자. {꿈 소재} 자리에는 실제 소재를 쓴다. 예: "## 1. 전통 해몽으로 본 용꿈"
3) ## 2. 심리학적 관점에서 본 {꿈 소재}: 300~400자. 여기도 실제 소재로 바꿔 쓴다.
4) ## 3. 장면별로 달라지는 해석: 도입 1~2문장 + 마크다운 표 1개. 표 열은 "장면 | 전통 해몽 | 심리적 의미", 행은 4~6개. 표 앞뒤로 빈 줄을 둔다.
5) ## 4. 꿈에서 깬 뒤 돌아볼 점: "- "로 시작하는 목록 3~4개. 현실에서 스스로 확인해 볼 질문 형태로 쓴다.
6) ## Q&A: 자주 묻는 질문: **Q. 질문** 한 줄 + 바로 다음 줄에 답변. 2~3개.
- content 전체는 공백 포함 1,800~2,400자.
- 본문에 # (H1)은 넣지 않는다. 이미지 마크다운도 넣지 않는다. 그림은 스크립트가 따로 넣는다.
- 소제목(##) 다음에는 빈 줄을 둔다. 한 문단은 2~3문장으로 끊고 문단 사이에 빈 줄을 둔다.
- 굵은 글씨(**)는 핵심 표현에만 쓰고 한 문단에 2개 이하로 쓴다.

[title / metaDescription / tags]
- title: 25~45자. 꿈 소재를 앞쪽에 두고 "태몽", "길몽", "흉몽", "해몽", "의미" 중 글에 맞는 말을 자연스럽게 넣는다. 낚시성 표현과 특수문자 남발 금지.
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
  if (/[({]\s*(꿈\s*)?소재\s*[)}]/.test(text)) return "소제목에 틀 글자((소재))가 그대로 남아 있습니다";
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
    CATEGORY_GUIDE[entry.category] ?? "",
    `핵심 키워드: ${entry.keyword}`,
    "위 꿈 키워드로 '태몽·길몽·흉몽 사전' 기준에 맞는 글을 JSON으로 작성해 주세요.",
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

async function ensureStorageBucket(supabase: SupabaseClient): Promise<void> {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) {
    console.warn(`[Storage] 버킷 목록 조회 건너뜀: ${error.message}`);
    return;
  }
  if (!buckets?.some((b) => b.name === STORAGE_BUCKET)) {
    const { error: createErr } = await supabase.storage.createBucket(STORAGE_BUCKET, { public: true });
    if (createErr) console.warn(`[Storage] 버킷 생성 실패: ${createErr.message}`);
    else console.log(`[Storage] 공개 버킷 생성 완료: ${STORAGE_BUCKET}`);
  }
}

/** 썸네일을 그려 Supabase Storage에 올립니다. 실패하면 그림 없이 저장합니다. (제목 카드가 대신 보입니다) */
async function makeThumb(
  supabase: SupabaseClient,
  keyword: string,
  categorySlug: string,
  id: number
): Promise<string | null> {
  try {
    const name = `${Date.now()}-${id}.png`;
    const file = path.join(os.tmpdir(), name);
    renderThumb(keyword, categorySlug, file);
    await ensureStorageBucket(supabase);
    const storagePath = `figures/${SITE_ID}/${name}`;
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, fs.readFileSync(file), { contentType: "image/png", upsert: true });
    if (error) throw error;
    return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath).data.publicUrl;
  } catch (err) {
    console.warn(`[auto-post] 썸네일을 만들지 못했습니다: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

/** 저장 권한이 있는 키인지 글을 쓰기 전에 확인합니다. 키 값은 어디에도 출력하지 않습니다. */
function checkSupabaseKey(key: string | undefined): void {
  const guide =
    "Supabase > Settings > API Keys 에서 service_role 키(또는 sb_secret_ 키)를 복사해 GitHub Secrets의 SUPABASE_SERVICE_ROLE_KEY에 다시 넣어 주세요.";
  if (!key) throw new Error(`SUPABASE_SERVICE_ROLE_KEY가 없습니다. ${guide}`);
  if (key.startsWith("sb_secret_")) return;
  if (key.startsWith("sb_publishable_")) {
    throw new Error(`SUPABASE_SERVICE_ROLE_KEY에 공개용(publishable) 키가 들어 있습니다. ${guide}`);
  }
  let role = "";
  try {
    role = String(JSON.parse(Buffer.from(key.split(".")[1] ?? "", "base64url").toString("utf8")).role ?? "");
  } catch {
    // 아래에서 형식 오류로 처리
  }
  if (role === "service_role") return;
  if (role === "anon") {
    throw new Error(`SUPABASE_SERVICE_ROLE_KEY에 공개용(anon) 키가 들어 있습니다. ${guide}`);
  }
  throw new Error(`SUPABASE_SERVICE_ROLE_KEY가 Supabase 키 형식이 아닙니다. ${guide}`);
}

async function main() {
  loadEnvFile();
  const isDryRun = process.argv.includes("--dry-run");
  if (!isDryRun) checkSupabaseKey(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());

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

  const thumbUrl = await makeThumb(supabase, target.keyword, categorySlug, target.id);

  const { data: inserted, error: insertError } = await supabase
    .from("posts")
    .insert({
      site_id: SITE_ID,
      slug,
      title: article.title,
      excerpt: article.metaDescription,
      content: article.content,
      thumbnail: thumbUrl,
      category: categorySlug,
      tags: article.tags,
      published: false, // 확인한 뒤 공개합니다.
    })
    .select("id, slug")
    .single();

  if (insertError) {
    throw new Error(`Supabase posts 저장 실패: ${insertError.message.slice(0, 300)}`);
  }

  target.status = "done";
  fs.writeFileSync(KEYWORDS_FILE, `${JSON.stringify(keywords, null, 2)}\n`, "utf8");
  console.log(
    `[auto-post] 비공개 저장 완료! post_id=${inserted.id}, slug=${inserted.slug}, keywords.json #${target.id} -> done`
  );
}

main().catch((err) => {
  console.error("[auto-post] 오류 발생:", err instanceof Error ? err.message : err);
  process.exit(1);
});
