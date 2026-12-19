# NOTE 02 · npm Workspaces로 프로젝트 초기화하기

목표는 루트에서 웹, API, 공통 코드의 위치를 확인하고 API 테스트를 실행하는 것이다. 초기화는 이미 완료했다. 다시 실습할 때는 3번부터 시작한다.

## 1. 무엇을 관리할까?

Node.js는 브라우저 밖에서 자바스크립트를 실행한다. npm은 필요한 코드를 설치하고 프로젝트에 등록된 명령을 실행한다. npm에서 패키지는 package.json으로 이름과 버전 등을 정의한 코드 묶음이다. 외부에 공개하지 않고 로컬에서만 사용할 수도 있다.

모노레포는 여러 프로젝트를 한 Git 저장소에 보관하는 방식이다. Git은 파일 변경 이력을 관리한다. npm Workspaces는 그 안의 여러 패키지를 한 곳에서 설치하고 선택해 실행하는 기능이다. GitHub 업로드와 Cloudflare 배포는 별개다.

## 2. 이번에 만든 구조

1. AiAnswer에서 `git init -b main`으로 로컬 저장소를 만들었다.
2. `npm.cmd init -y`로 기본 설정을 만들고 [루트 package.json](../package.json)을 편집했다. -y는 초기 질문에 기본값을 사용한다.
3. [웹](../apps/web/package.json), [API](../apps/api/package.json), [공통 코드](../packages/shared/package.json)에 각각 package.json을 만들었다. 기존 서버와 테스트는 apps/api로 이동했다.
4. `npm.cmd install --offline --ignore-scripts --no-audit --no-fund`로 로컬 패키지만 연결했다. 이번에는 외부 의존성이 없어 오프라인으로 가능했다. 설치 스크립트 실행도 생략했다.

| 루트 설정 | 의미 |
|---|---|
| name | npm에서 쓸 소문자 이름 aianswer |
| private | true이면 npm 레지스트리에 실수로 게시하는 일을 막는다. GitHub 공개 범위는 별도로 설정한다. |
| workspaces | apps/*와 packages/* 바로 아래에서 package.json이 있는 폴더를 찾는다. |
| scripts | 자주 쓰는 명령에 이름을 붙인다. |

@aianswer/api에서 @aianswer는 이름을 묶는 범위(scope), api는 개별 이름이다. npm install이 만든 node_modules 안의 로컬 연결은 원래 폴더를 가리킨다. package-lock.json은 설치 구성을 기록한다. 잠금 파일은 Git으로 관리하고 node_modules는 제외한다.

## 3. PowerShell에서 확인하기

~~~powershell
Set-Location D:\HelloAI\AiAnswer
npm.cmd ls --depth=0
npm.cmd pkg get name --workspaces
npm.cmd test
~~~

첫 조회에서는 세 패키지와 연결 경로가 나온다. 두 번째는 각 작업 공간의 이름을 읽는다. --workspaces는 전체, --workspace는 지정한 한 곳을 선택한다.

루트에서 npm.cmd test를 입력하면 루트 scripts.test가 npm test --workspace @aianswer/api를 호출한다. 그러면 apps/api에서 node --test server.test.mjs가 실행된다. 서버가 임시 포트에서 요청을 처리한 뒤 종료하므로 서버를 미리 켤 필요가 없다.

직접 화면에서 보려면 `npm.cmd run dev:api`를 실행하고 http://127.0.0.1:3000/products/demo-001 을 연다. 종료는 Ctrl+C다. 아직 Node.js 실습 서버이므로 운영 경로 /api/v1/은 붙이지 않는다.

> **NOTE · 스스로 확인하기** [npm Workspaces 공식 설명](https://docs.npmjs.com/cli/v11/using-npm/workspaces/)에서 자동 연결과 작업 공간별 명령 실행을 찾아본다. 왜 루트에서 실행한 테스트가 apps/api 안의 파일을 찾는지 설명해 본다.
