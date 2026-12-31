# N07 팩트체크 — 만약 내 그림자가 따로 걸어 다닌다면?

- 검수일: 2026-12-31 (별도 검수 패스, 대본 작성자 아님)
- 전제(그림자가 혼자 걸어감)는 의도된 허구이므로 검수 대상에서 뺐습니다. 아래는 대본 속 실제 과학 주장만 다룹니다.
- 줄 번호는 `lines[]` 순서(1부터)입니다.
- story.json은 고치지 않았습니다.

## 검수 표

| # | 주장 (대본 줄) | 출처 URL (실제로 연 것) | 확인 결과 | 고칠 점 |
|---|---|---|---|---|
| 1 | 그림자는 물체가 아니라 빛이 가려진 자리일 뿐 (4줄) | https://van.physics.illinois.edu/ask/listing/2004 — "a shadow is a lack of light on a certain area", 질량이 없고 공간을 차지하지 않음 | 확인됨 | 없음 |
| 2 | 그래서 무게도 없다 (5줄) | 위와 같음 (질량 없음 → 무게 없음) | 확인됨 | 없음 |
| 3 | 그래서 속도 제한도 없다 (5줄) | 위 Illinois 페이지 + https://www.iflscience.com/shadows-can-move-across-a-surface-faster-than-the-speed-of-light-75112 — 그림자 '무늬'는 빛보다 빨리 움직일 수 있지만 "just illusions", "no information was transferred", 캡션 "Shadows still move at the speed of light" | 부분 | 말이 너무 셉니다. 그림자 모양이 바뀌는 소식 자체는 빛의 속도로만 전달됩니다(Illinois 페이지 Mike W. 답변). "제한이 없다"는 말은 그림자가 물리 법칙 밖에 있다는 오해를 부릅니다. 다음 줄(6줄)이 같은 내용을 더 정확하게 말하므로 이 부분은 빼는 게 좋습니다. |
| 4 | 아주 멀리 비친 그림자는 빛보다 빨리 움직일 수 있다 (6줄) | 위 두 출처: "On a screen far enough away, the shadow pattern moves faster than the speed of light" / 달 표면 예시 | 확인됨 (조건부) | 대본의 "~수도 있습니다 / can even"이라는 단서는 적절합니다. 원하면 "실제로 무언가가 날아가는 건 아니다"라는 단서를 덧붙여도 됩니다(권장 수정 참조). |
| 5 | 일식 때 달의 그림자는 비행기보다 빠르게 지구 위를 지나간다 (7줄) | https://www.space.com/how-fast-will-total-solar-eclipse-2024-travel — 2024년 개기일식 때 경로상 가장 느린 곳(멕시코 Nazas 부근)이 1,565 mph(2,519 km/h), 가장 빠른 곳(해 뜰 때 태평양)이 1,000만 mph 이상 / https://www.livescience.com/space/the-sun/longest-eclipse-ever-how-scientists-rode-the-supersonic-concorde-jet-to-see-a-74-minute-totality — 1973년 그림자 약 2,400 km/h, 콩코드 약 2,200 km/h(마하 2)로 따라감 / https://pilotinstitute.com/how-fast-do-airplanes-fly/ — 여객기 순항 약 830~900 km/h | 부분 | 여객기(~900 km/h)와 비교하면 2024년 경로 전 구간에서 2.8배 이상 빨라서 사실입니다. 하지만 "비행기 / a jet"는 범위가 너무 넓습니다. 콩코드(2,200 km/h)는 그림자에 거의 따라붙었고, SR-71 같은 군용 제트기(약 3,500 km/h)는 가장 느린 구간의 그림자(2,519 km/h)보다 빠릅니다. 그러니 "여객기 / passenger jet"로 좁혀야 합니다. 또 2024년 사례만으로 '모든 일식'을 검증한 건 아닙니다. 그림자가 지구 자전과 같은 방향으로 움직이는 구조상 일반적으로 성립하는 것으로 보이지만, 그 최소 속도를 다룬 출처는 열어 보지 못했습니다. |
| 6 | 맑은 날 그림자는 새까맣지 않고, 파란 하늘빛이 비쳐 살짝 푸르스름하다 (8–9줄) | https://wtamu.edu/~cbaird/sq/2014/02/10/why-doesnt-the-outside-world-appear-blue-even-though-so-much-light-comes-from-the-blue-sky/ — "Shadows on a clear day are therefore blue tinted", 그늘 속 물체는 "illuminated only by blue skylight" | 확인됨 | "살짝"이라는 표현은 적절합니다. 맑은 날에만 성립하므로 장면도 맑은 날로 유지해야 합니다. 같은 페이지에 따르면 사람 눈은 이 푸른 기운을 잘 알아채지 못하므로 화면 색은 과장하지 않는 게 좋습니다(짙은 남청색 정도면 충분). |
| 7 | 해는 점이 아니라 원판이라 가장자리가 흐릿하다 (반그림자) (10–11줄) | https://van.physics.illinois.edu/ask/listing/2068 — "the sun isn't a point, it has some spread", 반그림자 = "region around the umbra where the shadow is only partial" | 확인됨 | "빛이 조금 새어 든다"는 쉬운 표현으로 무리가 없습니다. 고칠 것 없음. |
| 8 | 그림자가 나무 그늘에 들어가면 사라진다. 그늘 안은 이미 빛이 가려져 있으니까 (12–13줄) | 1번 출처의 정의(빛이 가려진 영역)를 그대로 적용한 논리 | 확인됨 (논리 추론) | 짙은 그늘에서는 맞습니다. 나뭇잎 사이로 햇빛이 새는 얼룩 그늘에서는 그림자가 부분적으로 남을 수 있지만, 쇼츠 수준에서는 문제없습니다. |
| 9 | 해 질 녘 그림자는 키보다 몇 배나 길다 (14줄) | https://www.sciencing.com/determine-length-shadow-8767657 — 그림자 길이 = 높이 / tan(태양 고도) | 확인됨 (계산) | 공식에 넣으면 고도 15°에서 약 3.7배, 10°에서 약 5.7배, 5°에서 약 11배입니다. '해 질 녘'(고도 약 15° 이하)이면 "몇 배"는 맞습니다. 장면 메모의 "키의 4~6배"도 고도 약 9~14°에 해당해 맞습니다. |
| 10 | 해가 낮을수록 빛이 비스듬히 와서 그림자가 길어진다 (15줄) | https://www.cbsnews.com/pittsburgh/news/hey-ray-long-winter-shadows — "the Sun's light hits everything at a lower angle, casting longer shadows" + 위 sciencing 공식 | 확인됨 | 없음 |
| 11 | 해가 지면 그림자가 완전히 사라진다. 막을 빛이 없으면 그림자도 없다 (16–17줄) | 1번 출처의 정의를 적용한 논리 | 부분 | 해가 진 직후에도 하늘빛(박명)은 남아 있습니다. 사라지는 것은 '햇빛이 만든 또렷한 그림자'입니다. 달빛이나 가로등이 있으면 그림자가 다시 생깁니다(장면 메모에서 가로등을 끈 것은 맞는 처리). 17줄의 "빛"을 "햇빛"으로 바꾸면 정확해집니다. |
| 12 | 다음 날 아침 그림자가 발끝에 다시 붙어 있다 (18줄) | (상식. 그림자는 물체와 바닥이 닿는 곳에서 시작) | 확인됨 | 없음 |

## 반드시 고칠 문장

**5줄 (long_only) — "속도 제한도 없습니다"**
- 이유: 그림자 무늬가 빛보다 빨리 '지나갈' 수는 있지만, 그림자 모양이 바뀌는 소식은 빛의 속도로만 전달됩니다(출처: Illinois 2004, IFLScience). "속도 제한이 없다"고 단정하면 과장입니다. 6줄이 같은 내용을 단서와 함께 더 정확하게 말합니다.
- ko: `물체가 아니니, 무게도 없습니다.`
- en: `It isn't a thing, so it weighs nothing.`

**7줄 — "비행기보다 / faster than a jet"**
- 이유: 2024년 경로상 가장 느린 구간이 2,519 km/h입니다. 여객기(830~900 km/h)보다는 확실히 빠르지만, 군용 제트기 중에는 이보다 빠른 것이 있고 콩코드(2,200 km/h)는 그림자를 거의 따라잡았습니다. 비교 대상을 여객기로 좁혀야 사실이 됩니다. 장면 메모(작은 여객기 비교)와도 맞습니다.
- ko: `일식 때 달의 그림자는, 여객기보다 빠르게 지구 위를 지나갑니다.`
- en: `During an eclipse, the Moon's shadow crosses Earth faster than a passenger jet.`

## 권장 수정

**6줄 — 초광속 단서 (선택)**
- 지금 문장도 "~수도 있습니다"로 단서를 달아 사실입니다. 그래도 5줄의 과장을 빼면서 오해를 확실히 막고 싶다면 짧은 한 줄을 덧붙이세요(long_only 권장).
- 추가 ko: `실제로 무언가가 날아가는 건 아닙니다.`
- 추가 en: `Nothing is actually flying that fast.`
- (6줄 본문을 조금 바꾸고 싶다면 → ko: `아주 멀리 비친 그림자는, 빛보다 빨리 지나갈 수도 있습니다.` / en: `Cast far enough away, a shadow can even sweep by faster than light.`)

**17줄 (long_only) — "빛" → "햇빛"**
- 해가 진 뒤에도 하늘빛은 남아 있으므로 정확히 하기 위한 수정입니다.
- ko: `막을 햇빛이 없으면, 그림자도 없으니까요.`
- en: `No sunlight to block, no shadow.`

**9줄 — 연출 메모 (문장 수정 아님)**
- "살짝 푸르스름" 문장은 맞습니다. 화면에서는 그림자를 선명한 파랑이 아니라 짙은 남청색 정도로만 표현하세요. 장면도 맑은 하늘로 유지해야 합니다.

## 출처 교체

- facts[]의 6개 URL은 모두 실제로 열었고, 각 주장을 뒷받침합니다. 꼭 교체할 것은 없습니다.
- 다만 아래는 **추가**하거나 **보강**하는 것이 좋습니다.
  - facts[2] (일식 속도): space.com 페이지는 2024년 경로상 속도 범위가 2,519 km/h ~ 1,680만 km/h라고 밝힙니다. 기존 claim의 "시속 약 1,500마일(약 2,400km)"은 이 페이지의 수치(가장 느린 구간 1,565 mph = 2,519 km/h)와 맞지 않으므로 claim 문구를 `2024년 개기일식 때 달의 그림자는 가장 느린 구간에서도 시속 약 2,519km(1,565마일)로, 여객기 순항 속도(약 830~900km/h)보다 빨랐다`로 고치세요. 여객기 속도 근거로 https://pilotinstitute.com/how-fast-do-airplanes-fly/ 를 추가하세요. "비행기 전체가 아니라 여객기"라는 점의 근거로 https://www.livescience.com/space/the-sun/longest-eclipse-ever-how-scientists-rode-the-supersonic-concorde-jet-to-see-a-74-minute-totality (콩코드 2,200 km/h vs 그림자 2,400 km/h)도 추가하세요.
  - facts[5] (그림자 길이): CBS 페이지에는 수치가 없습니다. 14줄 "키보다 몇 배" 근거로 https://www.sciencing.com/determine-length-shadow-8767657 (그림자 길이 = 높이 / tan 고도)를 추가하세요.
  - facts[1] (초광속): IFLScience는 2차 매체입니다. 같은 내용을 담은 1차급 출처로 https://van.physics.illinois.edu/ask/listing/2004 (물리학자 Q&A, 정보는 빛의 속도로만 전달)를 함께 적으세요.

## 반영 결과 (대본 작성 세션)
- 반드시 고칠 2문장, 권장 2건(초광속 뒤 "실제로 무언가가 날아가는 건 아닙니다" 추가, "빛"→"햇빛") 모두 story.json에 반영.
- facts[1]·[2]·[5]는 claim 수정 및 `source_extra`에 추가 출처 기록.
