# manyag-render — 만약연구소 영상 렌더링 (GitHub Actions)

버튼 한 번으로 서버 6대가 장면을 나눠 렌더링하고, 자막·HUD·소리를 합친 완성 영상을 **Releases → out** 에 올려 줍니다.

## 처음 한 번만 하는 설정

1. **저장소 만들기**: GitHub 오른쪽 위 `+` → New repository → 이름 `manyag-render` → **Private** 선택 → Create.
2. **이 파일들 올리기**: 저장소 화면 → `Add file` → `Upload files` → 이 폴더 안의 내용(`.github`, `tools`, `README.md`)을 끌어다 놓기 → Commit changes.
   - 맥 Finder에서 `.github` 폴더가 안 보이면 **Cmd + Shift + .(마침표)** 를 누르면 보입니다.
   3. **큰 자료 올리기 (릴리스)**: 저장소 오른쪽 `Releases` → `Create a new release`
      - Tag: `assets` 입력 → "Create new tag" 선택
         - Title: `assets`
            - 아래 첨부 칸에 `bk_brand_assets.zip`, `bk_ch3.zip` 끌어다 놓기 (새 에피소드 zip도 나중에 여기 추가)
               - `Publish release`
               4. **권한 확인**: Settings → Actions → General → Workflow permissions → **Read and write permissions** → Save.

               ## 렌더링 돌리기

               1. 저장소 위쪽 `Actions` 탭 → 왼쪽 `만약 렌더` → 오른쪽 `Run workflow`.
               2. 칸 채우기 (처음엔 CH.3로 테스트):
                  - 에피소드 zip: `bk_ch3.zip`
                     - 장면 폴더: `ep02/ch3/ts` / 자막 폴더: `ep02/ch3/proj` / 장면 HTML: `index3.html`
                        - 테스트용 프레임 수: 먼저 `90` (3초만) → 잘 되면 `0` (전체)
                        3. `Run workflow` 클릭. 초록 체크가 뜨면 완료.
                        4. 결과: 저장소 오른쪽 `Releases` → `out` → mp4 다운로드.

                        ## 무료 한도
                        - 비공개 저장소는 한 달 2,000분 무료. 한 편 전체 렌더링 ≈ 120~180분(추정).
                        - 사용량: Settings(계정) → Billing and plans → Usage.

                        ## API 키는 채팅에 쓰지 마세요
                        ElevenLabs 키가 필요해지면: 저장소 Settings → Secrets and variables → Actions → New repository secret
                        - Name: `ELEVENLABS_API_KEY` / Secret: 키 붙여넣기
                        - 여기에 넣은 키는 아무도(Claude 포함) 볼 수 없고, 렌더 서버만 씁니다.
