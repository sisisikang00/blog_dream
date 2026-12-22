# 태몽·길몽·흉몽 사전 (blog_dream)

태몽, 길몽, 흉몽으로 풀이되는 꿈을 전통 해몽과 심리학적 관점으로 나눠 정리하는 사이트입니다.
같은 Supabase `posts` 테이블을 쓰는 다른 블로그와 `site_id` 값(`dream`)으로 글을 구분합니다.

- 사이트 주소: https://dream.sisidetail.space
- 자동 발행: GitHub Actions(`.github/workflows/auto-post.yml`)가 하루 2번 `data/keywords.json`의 pending 키워드 1개로 글을 만들어 Supabase에 올립니다.
- 썸네일: 꿈 소재 그림(`scripts/scenes.json`)과 짧은 제목으로 직접 그려 Supabase Storage에 저장합니다. 외부 사진은 쓰지 않습니다.
- 새 글은 비공개로 저장되고, 확인한 뒤 공개합니다.

## 환경변수

Vercel (사이트):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` = `https://dream.sisidetail.space`
- `NEXT_PUBLIC_CONTACT_EMAIL` (문의 메일, 선택)
- `GOOGLE_SITE_VERIFICATION`, `NAVER_SITE_VERIFICATION` (검색 등록용 소유 확인 값, 선택)

GitHub Actions Secrets (자동 발행):
- `EXAONE_API_KEY` (필수), `EXAONE_BASE_URL`, `EXAONE_MODEL` (선택)
- `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (필수, service_role 키)

## 로컬 실행

```bash
npm install
npm run dev
npm run auto-post:dry   # 저장 없이 글 생성만 시험
```
