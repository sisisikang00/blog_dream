# 블로그 네 개 (캐드 · 분실물 · 나들이 · 문구)

| 블로그 | 폴더 | 주소 | Vercel 프로젝트 |
| --- | --- | --- | --- |
| 레이어노트 | `content/cad` | layernote.sisidetail.space | cad-blog |
| 로스트픽 | `content/lost` | lostpick.sisidetail.space | lost-blog |
| 위크픽 | `content/trip` | weekpick.sisidetail.space | trip-blog |
| 멘트픽 | `content/word` | mentpick.sisidetail.space | word-blog |

- **글 추가:** `content/<블로그>/영문-주소.md` 파일을 만들고 push 하면 자동으로 배포됩니다. 머리말에 `draft: true`를 넣으면 공개되지 않습니다.
- **이름·색·카테고리:** `src/lib/sites.ts`
- **내 컴퓨터에서 보기:** `NEXT_PUBLIC_SITE=cad npm run dev`
