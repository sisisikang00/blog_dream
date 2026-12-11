# 꿈풀이 사전 설정 안내 (직접 넣어야 하는 것만 모았습니다)

키와 비밀번호는 보안상 사람이 직접 넣어야 합니다. 아래 순서대로 하면 됩니다. 이미 끝낸 항목에는 ✅ 표시를 했습니다.

## 진행 상황

- ✅ GitHub 저장소 `sisisikang00/blog_dream` 에 코드 올림
- ✅ Vercel 프로젝트 `dream-blog` 생성, GitHub 저장소 연결
- ✅ 도메인 `dream.sisidetail.space` 연결
- ✅ Vercel 환경변수 `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL` 입력
- ⬜ 1단계: Vercel에 Supabase 공개 키 넣기 (아래)
- ⬜ 2단계: 사이트 배포하고 열어 보기
- ⬜ 3단계: GitHub Secrets 5개 넣기
- ⬜ 4단계: 자동 발행 파일 옮기기
- ⬜ 5단계: 한 번 직접 실행해서 확인

---

## 1단계. Vercel에 Supabase 공개 키 넣기 (약 2분)

사이트가 글을 불러오려면 필요한 값입니다. 공개용 키라서 PickNote 사이트에 이미 있는 값을 그대로 쓰면 됩니다.

1. Vercel 대시보드에서 `picklenote` 프로젝트 → Settings → Environment Variables 로 갑니다.
2. `NEXT_PUBLIC_SUPABASE_ANON_KEY` 줄의 눈 모양 아이콘을 눌러 값을 보고 복사합니다.
3. `dream-blog` 프로젝트 → Settings → Environment Variables 로 갑니다.
4. Key 칸에 `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Value 칸에 방금 복사한 값을 붙여 넣고 Save 합니다. (Environments는 전체 선택 그대로 두면 됩니다.)

## 2단계. 배포하고 열어 보기

1. `dream-blog` → Deployments 로 갑니다.
2. 가장 위 배포가 없으면 Create Deployment, 있으면 오른쪽 점 세 개 → Redeploy 를 누릅니다.
3. 끝나면 `https://dream.sisidetail.space` 를 열어 메인 화면이 뜨는지 봅니다. 글이 아직 없으니 "아직 등록된 글이 없습니다" 문구가 보이면 정상입니다.

## 3단계. GitHub Secrets 5개 넣기 (약 5분)

자동으로 글을 쓰고 올리는 데 필요한 비밀값입니다. PickNote 저장소(`blog_01`)에 넣어 둔 것과 같은 값을 씁니다.

넣는 곳: GitHub `blog_dream` 저장소 → 위쪽 메뉴 Settings (톱니바퀴, 맨 오른쪽) → 왼쪽 Secrets and variables → Actions → New repository secret

(위쪽 메뉴의 "Actions" 탭과 다릅니다. 반드시 Settings 안의 Secrets and variables 입니다.)

| Name (정확히 이대로) | Secret (값) | 값을 찾는 곳 |
| --- | --- | --- |
| `EXAONE_API_KEY` | EXAONE API 키 | PickNote 로컬 폴더 `.env` 의 `EXAONE_API_KEY` |
| `EXAONE_BASE_URL` | EXAONE 주소 | 같은 `.env` 의 `EXAONE_BASE_URL` |
| `EXAONE_MODEL` | 모델 이름 | 같은 `.env` 의 `EXAONE_MODEL` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://beoymyybdthxujocnoyb.supabase.co` | 그대로 입력 (끝에 `/rest/v1` 같은 것 붙이지 않기) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 서비스 롤 키 | PickNote `.env` 또는 Supabase 대시보드 → Project Settings → API Keys |

주의할 점
- Name 칸에 이름을 먼저 적고, Secret 칸에 값을 붙여 넣습니다. 이름을 비우면 저장되지 않습니다.
- 서비스 롤 키는 모든 권한이 있는 키입니다. 채팅이나 코드 파일에 붙여 넣지 마세요.
- 5개를 다 넣으면 Secrets 목록에 이름 5개가 보여야 합니다.

## 4단계. 자동 발행 파일 옮기기

GitHub 연동 도구는 `.github/workflows` 폴더에 파일을 쓸 수 없어서, 파일을 `docs` 폴더에 두었습니다.

방법 A. GitHub 웹에서 하기 (가장 쉽습니다)
1. `blog_dream` 저장소 → `docs/auto-post.workflow.yml` 파일을 엽니다.
2. 오른쪽 위 복사 아이콘으로 내용 전체를 복사합니다.
3. 저장소 첫 화면 → Add file → Create new file 을 누릅니다.
4. 파일 이름 칸에 `.github/workflows/auto-post.yml` 을 입력합니다. (`/` 를 치면 폴더가 만들어집니다.)
5. 내용을 붙여 넣고 Commit changes 를 누릅니다.

방법 B. 내 컴퓨터에서 하기
1. `blog_02_dream` 폴더 안에 `.github\workflows` 폴더를 만듭니다.
2. `docs\auto-post.workflow.yml` 을 그 안으로 복사하고 이름을 `auto-post.yml` 로 바꿉니다.
3. git 으로 올립니다.

## 5단계. 한 번 직접 실행해서 확인

1. GitHub `blog_dream` 저장소 → 위쪽 메뉴 Actions 탭 → 왼쪽 Dream Auto Post 선택
2. 오른쪽 Run workflow → Run workflow 를 누릅니다.
3. 약 3~5분 뒤 초록색 체크가 뜨면 성공입니다. 빨간색이면 실행 기록을 눌러 어느 단계에서 실패했는지 알려 주세요.
4. `https://dream.sisidetail.space` 에 새 글이 보이는지 확인합니다. (반영까지 1분쯤 걸릴 수 있습니다.)

성공하면 그다음부터는 하루 2번(한국 시간 오전 9시, 오후 6시 무렵) 알아서 한 편씩 올라갑니다.

---

## 자주 막히는 곳

- 실행이 `Missing repository secret` 로 실패 → 3단계 Name 철자를 확인하세요. 대문자와 밑줄까지 같아야 합니다.
- 실행이 `Supabase posts 저장 실패` 로 실패, 내용에 HTML 이 보임 → `NEXT_PUBLIC_SUPABASE_URL` 값이 Supabase 주소가 아니라 다른 사이트 주소일 때 생깁니다. 값을 다시 입력하세요.
- 사이트는 뜨는데 글이 안 보임 → 1단계 키를 넣은 뒤 다시 배포(Redeploy) 했는지 확인하세요. 환경변수는 배포할 때 반영됩니다.
- 글 제목 사진이 없는 이유 → 꿈 소재와 안 맞는 사진이 나오는 것을 막으려고, 사진 대신 제목 카드(어두운 배경에 글자)를 자동으로 보여 줍니다. 모양은 `src/components/TitleCard.tsx` 에서 바꿉니다.

## 하루 발행 횟수 바꾸기

`.github/workflows/auto-post.yml` 의 `cron: "0 0,9 * * *"` 줄이 발행 시간입니다. 숫자는 UTC 기준이라 한국 시간에서 9시간을 뺍니다. 하루 1번으로 줄이려면 `"0 0 * * *"` 로 바꾸세요.
