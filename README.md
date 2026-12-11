# 꿈풀이 사전 (blog_dream)

꿈 소재별로 전통 해몽과 심리학적 해석을 정리하는 Next.js 블로그입니다. PickNote, SheetFix와 같은 구조(Supabase 공용 `posts` 테이블 + Vercel + GitHub Actions 자동 발행)로 만들었고, 디자인은 직접 바꾸기 쉽게 설정 파일 몇 개로 모아 두었습니다.

**처음이라면 `docs/SETUP.md` 부터 보세요.** 직접 넣어야 하는 키와 순서를 단계별로 적어 두었습니다.

## 디자인을 바꾸고 싶을 때 (Claude Code에 이렇게 말하면 됩니다)

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 사이트 이름, 소개 문구, 면책 문구 | `src/lib/site.ts` |
| 색상 (배경·포인트색·글자색) | `src/app/globals.css` 의 `@theme` 블록 |
| 카테고리 이름과 설명 | `src/lib/categories.ts` |
| 메인 화면 구성 | `src/app/page.tsx` |
| 상단 메뉴·검색창 | `src/components/SiteHeader.tsx` |
| 글 카드 모양 | `src/components/PostCard.tsx` |
| 대표 이미지 대신 쓰는 제목 카드 | `src/components/TitleCard.tsx` |
| 글 본문 스타일(소제목·표·목록) | `src/components/PostContent.tsx` |
| 하단 푸터 | `src/app/layout.tsx` |

## 환경 변수

로컬은 `.env.local`, 배포는 Vercel 환경 변수에 넣습니다.

- `NEXT_PUBLIC_SUPABASE_URL` : `https://beoymyybdthxujocnoyb.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : Supabase 공개(anon) 키
- `NEXT_PUBLIC_SITE_URL` : `https://dream.sisidetail.space`
- `NEXT_PUBLIC_ADSENSE_CLIENT` : 애드센스 승인 후에만 (`ca-pub-...`)
- `NEXT_PUBLIC_CONTACT_EMAIL` : 문의하기 페이지에 보일 메일 주소 (비워 두면 안내 문구만 보입니다)

## 자동 발행

하루 2번(한국 시간 09시·18시 무렵) 글이 한 편씩 올라갑니다. 켜는 방법은 `docs/SETUP.md` 의 3~5단계입니다.

주제 목록은 `data/keywords.json` 입니다. 발행이 끝난 항목은 `done` 으로 바뀝니다. 글 규칙(구조·금지 표현)은 `scripts/auto-post.ts` 의 `SYSTEM_PROMPT` 에서 고칩니다.

## 로컬 실행

```
npm install
npm run dev
```

글을 만들지 않고 결과만 보려면 `npm run auto-post:dry` (DB 저장 없음) 를 씁니다.
