<h1 align="center">DARI</h1>

<p align="center">
  <b>내 언어로 준비하는 난민신청</b><br>
  난민신청자의 모국어 신청서 작성·번역, 절차 준비, 경험 공유를 돕는 모바일 서비스
</p>

<p align="center">카카오 테크포임팩트 2026 · 공익법센터 어필(APIL) 협력 프로젝트</p>

<p align="center">
  <a href="https://jwl112.github.io/dari-feedback-preview/">웹 체험판 열기</a> ·
  <a href="#설치-및-실행">설치 및 실행</a> ·
  <a href="https://github.com/woojin0220/2026-TechForImpact-DARI/raw/refs/heads/main/docs/assets/dari-demo.mp4">데모 영상 보기</a>
</p>

---

## 풀고자 하는 문제

난민신청자는 낯선 언어로 자신의 경험을 설명하고, 신청 절차와 준비 서류를 찾아야 합니다. DARI는 **언어와 정보의 장벽으로 신청 준비에 어려움을 겪는 문제**에 주목했습니다.

- **문항 이해·답변 작성** — 행정·법률 문항을 이해하고, 자신의 경험을 구체적으로 적는 부담
- **민감한 정보의 노출 우려** — 박해 경험과 신분 정보를 번역 서비스나 타인에게 전달할 때의 불안
- **흩어진 준비 정보** — 방문 장소·일정·서류·준비 방법을 각각 찾아야 하는 불편

## 주요 기능과 기대 효과

| 기능 | 제공 내용 | 기대 효과 |
| :--- | :--- | :--- |
| **신청서 작성** | 문항 유형별 입력, 작성 안내, 원문·번역 비교, PDF·HWP 출력 | 문항 이해부터 작성본 출력까지 한곳에서 진행 |
| **스케줄러** | 방문 날짜·시간·장소, 일정별 준비 목록, 절차별 서류·준비 방법 안내 | 언제·어디로·무엇을 챙겨 가야 하는지 한눈에 확인 |
| **커뮤니티** | 질문·답변, 방문 후기, 생활 정보 공유 | 먼저 경험한 사람의 도움을 얻고, 자신의 경험도 나누는 공간 |

**일반 번역기·LLM과의 차이**

- **공식 신청서에 맞춘 작성** — 선택·단답·서술형에 맞는 입력과 조건별 안내, 공식 서식 출력
- **사용자가 직접 작성하고 확인** — 진술을 대신 생성하기보다 원문을 보존하고 번역·검토를 지원
- **작성 이후의 준비까지 연결** — 일정·준비 서류·경험 공유를 함께 제공

모바일 ML Kit 버전은 번역을 기기 안에서 처리합니다. 빌드 방법은 아래 모바일 안내에서 확인할 수 있습니다.

## 데모 영상

**신청서 작성 → 스케줄러 → 커뮤니티** · 46초 · MP4

[![DARI 데모 영상 미리보기 — 클릭하여 영상 열기](docs/assets/dari-demo-preview.png)](https://github.com/woojin0220/2026-TechForImpact-DARI/raw/refs/heads/main/docs/assets/dari-demo.mp4)

[▶ 데모 영상 보기·다운로드](https://github.com/woojin0220/2026-TechForImpact-DARI/raw/refs/heads/main/docs/assets/dari-demo.mp4)

## 설치 및 실행

### 바로 체험하기

**[웹 체험판 열기 →](https://jwl112.github.io/dari-feedback-preview/)**

설치·로그인 없이 가상 데이터와 번역 예시로 사용 흐름을 확인할 수 있습니다. iPhone은 Safari에서 **공유 → 홈 화면에 추가**로 앱처럼 실행할 수 있습니다.

### 최신 소스 실행하기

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

> 작성본은 PDF·HWP로 내려받을 수 있습니다. 실제 제출 전에는 인쇄 후 필요한 자필 서약·서명을 마치고, 담당 기관의 안내를 확인해 주세요.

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
