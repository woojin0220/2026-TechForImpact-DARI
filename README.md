<h1 align="center">DARI</h1>

<p align="center">
  <b>내 언어로 준비하는 난민신청</b><br>
  난민신청자의 모국어 신청서 작성·번역, 절차 준비, 경험 공유를 돕는 모바일 서비스
</p>

<p align="center">카카오 테크포임팩트 2026 · 공익법센터 어필(APIL) 협력 프로젝트</p>

<p align="center">
  <a href="#주요-기능">주요 기능</a> ·
  <a href="https://github.com/woojin0220/2026-TechForImpact-DARI/releases/download/local-drafts-20261204/DARI-Android-20261204.apk">Android APK 받기</a> ·
  <a href="https://jwl112.github.io/dari-feedback-preview/">웹 체험판 열기</a> ·
  <a href="#설치-및-실행">설치 및 실행</a> ·
  <a href="https://github.com/woojin0220/2026-TechForImpact-DARI/raw/refs/heads/main/docs/assets/dari-demo.mp4">데모 영상 보기</a>
</p>

[![DARI의 세 가지 기능 — 신청서 작성, 스케줄러, 커뮤니티](docs/assets/features/overview.png)](https://github.com/woojin0220/2026-TechForImpact-DARI/raw/refs/heads/main/docs/assets/dari-demo.mp4)

<p align="center"><sub>발표 자료의 기능 예시 화면입니다. 실제 화면은 실행 버전에 따라 다를 수 있습니다.</sub></p>

---

## 풀고자 하는 문제

난민신청자는 낯선 언어로 자신의 경험을 설명하고, 신청 절차와 준비 서류를 찾아야 합니다. DARI는 **언어와 정보의 장벽으로 신청 준비에 어려움을 겪는 문제**에 주목했습니다.

- **문항 이해·답변 작성** — 행정·법률 문항을 이해하고, 자신의 경험을 구체적으로 적는 부담
- **민감한 정보의 노출 우려** — 박해 경험과 신분 정보를 번역 서비스나 타인에게 전달할 때의 불안
- **흩어진 준비 정보** — 방문 장소·일정·서류·준비 방법을 각각 찾아야 하는 불편

## 주요 기능

### 01. 신청서 작성

**문항을 이해하고, 내 언어로 답한 뒤 신청서 작성본까지.**

![질문 옆에서 공식 작성 안내를 확인하며 모국어로 답변하는 화면](docs/assets/features/application-guide.png)

- **문항별 입력** — 선택·단답·서술형에 맞는 입력 방식과 조건별 작성 안내
- **번역 확인** — 원문을 보존하고 번역 결과와 나란히 비교·수정
- **작성본 출력** — PDF·HWP로 저장, 긴 답변은 문항 번호가 표시된 별지로 연결

<details>
<summary><b>입력 방식·번역 확인·출력 화면 더 보기</b></summary>

**유형에 맞춘 입력** — 성·이름은 항목별로, 선택형은 답변에 해당하는 내용만 입력합니다.

![기본 정보의 단답형 입력과 답변에 따라 추가 문항이 표시되는 선택형 입력](docs/assets/features/application-input.png)

**원문과 번역 비교** — 사용자가 쓴 원문을 남겨두고, 번역을 대조하며 확인합니다.

![작성한 원문과 한국어 번역을 함께 확인하는 화면](docs/assets/features/application-review.png)

**공식 서식으로 출력** — 확인한 답변을 신청서에 반영하고, 분량이 넘는 내용은 별지로 연결합니다.

![앱에서 작성한 답변을 실제 신청서 서식에 반영하여 PDF 또는 HWP로 내려받는 화면](docs/assets/features/application-export.png)

</details>

작성본을 내려받은 뒤 인쇄하여 필요한 자필 서약·서명을 마치고, 담당 기관의 안내에 따라 제출합니다.

### 02. 스케줄러

**언제, 어디로, 무엇을 챙겨 가야 하는지 한 일정에서 확인.**

![신청서 제출 일정에 방문 전 준비 목록을 연결하고 완료 여부를 확인하는 스케줄러](docs/assets/features/scheduler.png)

- **일정과 준비를 함께 관리** — 방문 날짜·시간·장소와 일정별 준비 목록 확인
- **준비 방법까지 안내** — 신청 전 준비·제출·면접 단계별로 필요한 서류와 구하는 방법 확인

<details>
<summary><b>준비 항목의 상세 안내 보기</b></summary>

'사진 준비'를 누르면 필요한 규격과 수량, 어디서 어떻게 준비할지까지 확인할 수 있습니다.

![제출용 사진의 규격과 촬영 시점, 수량 및 사진관에서 요청할 내용을 안내하는 화면](docs/assets/features/scheduler-guide.png)

</details>

### 03. 커뮤니티

**공식 안내만으로 해결되지 않는 질문과 경험을 나누는 공간.**

![방문 후기를 찾고, 게시글에 댓글로 질문하고, 자신의 준비 경험을 작성하는 커뮤니티 사용 흐름](docs/assets/features/community.png)

방문 후기와 준비 경험을 찾아보고, 댓글로 궁금한 점을 묻고, 이후에는 자신의 경험도 남깁니다. 신청 준비를 넘어 생활 정보를 나누는 지속적인 교류를 지향합니다.

## DARI의 차별점

- **공식 신청서에 맞춘 작성** — 선택·단답·서술형에 맞는 입력과 조건별 안내, 공식 서식 출력
- **사용자가 직접 작성하고 확인** — 진술을 대신 생성하기보다 원문을 보존하고 번역·검토를 지원
- **작성 이후의 준비까지 연결** — 일정·준비 서류·경험 공유를 함께 제공

모바일 ML Kit 버전은 번역을 기기 안에서 처리합니다. 빌드 방법은 아래 모바일 안내에서 확인할 수 있습니다.

## 데모 영상

**신청서 작성 → 스케줄러 → 커뮤니티** · 46초 · MP4

[▶ 데모 영상 보기·다운로드](https://github.com/woojin0220/2026-TechForImpact-DARI/raw/refs/heads/main/docs/assets/dari-demo.mp4)

## 설치 및 실행

### 바로 체험하기

| 사용 환경 | 설치·체험 |
|---|---|
| **Android 앱** | [APK 받기](https://github.com/woojin0220/2026-TechForImpact-DARI/releases/download/local-drafts-20261204/DARI-Android-20261204.apk) · [카톡 전송용 ZIP](https://github.com/woojin0220/2026-TechForImpact-DARI/releases/download/local-drafts-20261204/DARI-Android-20261204.zip) |
| **iPhone·모바일 웹** | [웹 체험판 열기](https://jwl112.github.io/dari-feedback-preview/) |
| **웹 배포 파일** | [정적 빌드 ZIP](https://github.com/woojin0220/2026-TechForImpact-DARI/releases/download/local-drafts-20261204/DARI-iPhone-web-20261204.zip) |

**Android:** 기존 체험 앱 위에 업데이트 설치할 수 있습니다. Google ML Kit 온디바이스 번역과 같은 기기에서의 암호화 이어쓰기를 포함합니다. 표시 버전은 `1.0.1-feedback.20261204`입니다.

**iPhone:** Safari에서 웹 체험판을 열고 **공유 → 홈 화면에 추가**로 실행합니다. 웹은 가상 체험 계정과 고정 번역 예시를 사용합니다.

[설치 안내·전체 다운로드](https://github.com/woojin0220/2026-TechForImpact-DARI/releases/tag/local-drafts-20261204) · [배포 버전 소스](https://github.com/woojin0220/2026-TechForImpact-DARI/tree/feat/persistent-local-drafts-20261204)

### main 개발 소스 실행하기

필요 환경: **Node.js 22 이상 · npm · Git**

```sh
git clone --branch main --single-branch https://github.com/woojin0220/2026-TechForImpact-DARI.git DARI
cd DARI/capacitor-web
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

1. 브라우저에서 **http://127.0.0.1:5173** 접속
2. 언어 선택 후 **Supervisor 테스트 계정으로 입장**
3. 신청서·스케줄러·커뮤니티 화면 체험

화면 체험에는 `.env` 설정이 필요하지 않습니다. Supervisor 계정은 개발 서버 전용입니다. 실제 번역은 별도 실행 환경이 필요하며, 공개 웹 체험판은 `main`과 별도 버전입니다.

<details>
<summary><b>모바일 빌드·실제 번역·개발 설정</b></summary>

- **Android·iOS ML Kit 버전**: [`feat/mobile-mlkit` 빌드 안내](https://github.com/woojin0220/2026-TechForImpact-DARI/blob/feat/mobile-mlkit/docs/MOBILE_MLKIT_HANDOFF.md)
- **main의 모바일 모델 실행**: [모델·실행 환경 안내](docs/NATIVE_LLM.md)
- **실제 계정·공유 커뮤니티 연결**: [Supabase 설정](docs/PLATFORM_AUTH.md)
- **웹 체험판 배포**: [웹 체험판 안내](https://github.com/woojin0220/2026-TechForImpact-DARI/blob/feat/web-feedback/docs/WEB_FEEDBACK.md)

**브라우저에서 실제 번역 실행**: Python 3와 [Ollama](https://ollama.com/) 설치 후, 저장소 루트에서 별도 터미널로 실행합니다. 아래는 개발 컴퓨터에서 로컬 모델을 사용하는 예시입니다.

```powershell
ollama pull qwen3:4b
$env:DARI_TRANSLATION_MODEL = 'qwen3:4b'
python local_verification_server.py
```

`capacitor-web/`에서 빌드·테스트:

```sh
npm run build
npm test
```

기술 구성: React · TypeScript · Vite · Capacitor · Supabase

</details>

## 관련 자료

| 구분 | 자료·링크 |
| :--- | :--- |
| 최종 발표 자료 | 링크 추가 예정 |
| 참고 자료 | 자료명·링크 추가 예정 |
| 공식 신청서 | [사용한 서식의 출처·개정일](capacitor-web/public/forms/refugee-application-2024-hwp.source.json) |
| 펠로우 조직 | [공익법센터 어필(APIL)](https://apil.or.kr/) |
| 프로그램 | [카카오 테크포임팩트](https://techforimpact.io/) |

## 팀 소개

**DARI · KAIST 학생 4인 팀**

| 팀원 | 역할 | 연락 채널 |
| :--- | :--- | :--- |
| **이재원 · 팀장** | 기획 · 대외 소통 · 디자인 · 개발 · 발표 | 추가 예정 |
| **김태완** | 디자인 · 개발 | 추가 예정 |
| **이서진** | 기획 · 개발 | 추가 예정 |
| **홍우진** | 기획 · 개발 | 추가 예정 |

- **멘토**: 박민영 · 카카오 · 연락 채널 추가 예정
- **펠로우**: 공익법센터 어필(APIL) · 담당자·연락 채널 추가 예정
