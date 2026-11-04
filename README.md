# TRACE

시화호 조력뮤지엄 졸업 프로젝트 웹사이트입니다. 이 패키지의 `dist/`에는 현재 배포본의 HTML, CSS, JavaScript와 정적 파일을 담았습니다.

- 배포본 소스 커밋 `02b09a3231caa70d92375780867daf995c40ad83`
- [TRACE 배포 사이트](https://trace-sihwa-white.perkytern2049.chatgpt.site)

## 로컬에서 실행

Node.js 20 이상과 npm이 필요합니다. ZIP을 푼 뒤 `TRACE` 폴더에서 실행하세요.

```sh
npm ci
npm start
```

브라우저에서 [http://127.0.0.1:8080](http://127.0.0.1:8080)을 엽니다. 카메라 손짓 체험은 브라우저에서 카메라 권한을 허용해야 사용할 수 있습니다. 배포 환경에서는 HTTPS로 제공하세요.

## 수정, 빌드, 배포

페이지와 인터랙션은 `dist/`에서 직접 편집합니다. 정적 사이트이므로 별도 번들링 과정 없이 `dist/`가 곧 배포 폴더입니다.

```sh
npm run build
```

이 명령은 사이트 JavaScript 문법을 검사합니다. 정적 호스팅의 게시 루트로 `dist/`를 지정하면 됩니다. GitHub에 올릴 때는 `TRACE` 폴더 안의 파일과 폴더를 저장소 루트에 넣으세요.

## 파일 구성과 의존성

| 경로 | 내용 |
| --- | --- |
| `dist/index.html` | 페이지 및 각 섹션 |
| `dist/app.js`, `dist/spatial.js` | 모션, 공간 영상, 층별 조닝, 계단 화살표 및 손짓 체험 |
| `dist/*.css` | 레이아웃과 반응형 스타일 |
| `dist/assets/` | 로고, 이미지, 조닝 SVG, 공간 영상 8개와 Pretendard 글꼴 |
| `dist/assets/vision/` | MediaPipe Tasks Vision JavaScript, WASM과 손 인식 모델 |
| `package.json`, `package-lock.json` | 실행·검사 명령과 npm 잠금 파일 |
| `scripts/serve.mjs` | Node.js 내장 기능으로 실행하는 로컬 정적 서버 |

npm에서 내려받아야 하는 패키지는 없습니다. 사이트에서 쓰는 글꼴과 손 인식 실행 파일은 `dist/assets/`에 포함되어 있습니다.

- Pretendard 1.3.9 글꼴 — [프로젝트](https://github.com/orioncactus/pretendard/tree/v1.3.9)
- MediaPipe Tasks Vision 0.10.21 브라우저 런타임 — [프로젝트](https://github.com/google-ai-edge/mediapipe/tree/v0.10.21)
