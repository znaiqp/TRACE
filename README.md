# TRACE

시화 조력뮤지엄 졸업설계 웹사이트입니다. HTML, CSS, JavaScript와 이미지·영상·글꼴을 `dist/`에서 관리합니다.

현재 Sites 배포 버전은 2이며, Sites 소스 커밋은 `3cf29fd51e414ad4bcc01e67f225916723f1b076`입니다. [TRACE 사이트](https://trace-sihwa-rendering.znai.chatgpt.site/)

## 실행

Node.js 20 이상에서 저장소 루트 기준으로 실행합니다.

```sh
npm ci
npm start
```

브라우저에서 `http://127.0.0.1:8080/`을 엽니다. 실행 스크립트는 Node.js 내장 모듈을 사용합니다.

## 검사와 배포

```sh
npm run build
```

이 명령은 사이트 JavaScript 문법을 검사합니다. 정적 호스팅의 게시 디렉터리는 `dist/`입니다.

## 작업 이어가기

새 Codex 세션에서는 `CODEX_HANDOFF.md`를 먼저 읽고 실행 화면을 확인하세요. 문서에 최신 동작, 주요 파일, 유지할 디자인과 검수 항목을 정리했습니다.
