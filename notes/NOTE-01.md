# NOTE 01 · 상품 한 건이 화면과 AI에 전달되는 과정

**학습 목표**는 “고양이 사료 무게가 얼마인가요?”라는 질문에 사람이 보는 화면과 AI가 받는 데이터가 어떻게 같은 답을 줄 수 있는지 설명하는 것이다.

## 1. 지금 실행할 수 있는 코드

[server.mjs](../apps/api/server.mjs)는 Node.js로 만든 작은 HTTP 서버다. 서버는 요청을 기다렸다가 응답하는 프로그램이다. 이 실습에서는 내 컴퓨터가 서버 역할도 한다. 아직 Astro, Hono, Cloudflare를 연결하지 않았다.

~~~powershell
Set-Location D:\HelloAI\AiAnswer
npm.cmd run dev:api
~~~

브라우저에서 http://127.0.0.1:3000/products/demo-001 을 연다.

| 부분 | 의미 |
|---|---|
| http | 요청과 응답을 주고받는 통신 규칙 |
| 127.0.0.1 | 지금 사용하는 내 컴퓨터 |
| 3000 | 이 서버가 요청을 기다리는 포트 번호 |
| /products/demo-001 | 조회할 상품을 가리키는 경로 |

브라우저가 주소를 열 때 보내는 GET은 정보를 읽겠다는 요청이다. 서버의 createServer는 요청이 올 때 실행할 함수를 등록한다. found는 요청 방식과 경로가 일치하는지 검사한다. writeHead는 결과 코드와 데이터 형식을 정한다. JSON.stringify는 자바스크립트 객체를 JSON 문자열로 변환하고 end가 응답을 마친다.

~~~json
{ "weight": { "value": 500, "unit": "g" } }
~~~

응답 중 무게 부분이다. 프로그램은 숫자와 단위를 따로 읽어 0.5kg과 비교할 수 있다. 단위 변환은 별도로 구현해야 한다. 이 상품은 가상 자료이며 unverified는 검증 전이라는 뜻이다. purchaseUrl이 null이어도 품절이라고 판단할 근거는 없다.

> **NOTE · 직접 확인** 브라우저에서 F12 → 네트워크 탭을 열고 새로고침한다. demo-001 요청의 상태 코드 200과 응답을 확인한다. 주소 끝을 missing으로 바꾸면 404가 된다. 터미널에서 Ctrl+C로 종료한 뒤 npm.cmd test로 같은 동작을 자동 검사한다.

## 2. Hono가 요청을 분류하는 방법

API는 프로그램끼리 어떤 요청을 보내고 어떤 응답을 받을지 정한 약속이다. Hono는 이 약속에 따라 요청을 담당 함수로 연결하는 웹 프레임워크다. 이 연결을 라우팅이라고 한다.

~~~ts
app.get('/products/:id', (c) => {
  const id = c.req.param('id')
  return c.json({ id })
})
~~~

위 코드는 동작 설명용 발췌다. app은 Hono 앱이고 get은 GET 요청을 등록한다. :id는 상품마다 달라지는 자리다. c는 이번 요청과 응답을 다루는 객체다. demo-001을 요청하면 id에 그 문자열이 들어간다. 이 예시는 받은 ID만 돌려주므로 실제 상품 존재 여부는 아직 검사하지 않는다.

> **NOTE · 찾아보기** [Hono Routing](https://hono.dev/docs/api/routing)에서 Path Parameter를 읽고 현재 서버의 고정 경로 검사와 비교한다.

## 3. Astro가 사람에게 보여 줄 페이지를 만드는 방법

Astro는 데이터와 HTML을 조합해 웹페이지를 만든다. 예를 들어 src/pages/index.astro는 홈페이지에 대응한다. 아래는 무게 표시만 연습하는 예시다.

~~~astro
---
const weight = { value: 500, unit: 'g' }
---
<p>포장 무게는 {weight.value}{weight.unit}입니다.</p>
~~~

두 줄의 --- 사이에서 화면에 쓸 값을 준비한다. 아래 HTML의 중괄호 자리에 값이 들어가면 브라우저에는 ‘포장 무게는 500g입니다.’가 보인다. 실제 연결 단계에서는 고정값을 Hono API 응답으로 교체한다.

페이지를 미리 만들면 생성 시점의 값이 남는다. 요청이 올 때 만들면 그 시점에 API를 조회할 수 있다. 가격처럼 자주 바뀌는 정보는 원본을 언제 확인했는지도 함께 표시해야 한다.

> **NOTE · 찾아보기** [Astro Pages](https://docs.astro.build/en/basics/astro-pages/)에서 파일 경로와 URL의 관계를 살펴본다. 검색어는 static rendering, on-demand rendering이다.

## 4. Cloudflare에서 코드는 어디서 실행되고 데이터는 어디에 남을까?

| 구성 요소 | 이 프로젝트에서 맡을 일 |
|---|---|
| [Workers](https://developers.cloudflare.com/workers/) | 요청을 받아 Hono 코드와 요청 시 실행할 Astro 코드를 구동한다. |
| [D1](https://developers.cloudflare.com/d1/) | 상품, 포장 규격, 출처, 검수 상태를 표에 저장하고 SQL로 조회한다. |
| [R2](https://developers.cloudflare.com/r2/) | 보관 권한을 확인한 포장 사진이나 근거 파일을 저장한다. D1에는 파일을 찾을 키를 기록한다. |

바인딩은 실행 중인 코드가 특정 저장소를 사용할 수 있도록 이름을 붙여 연결하는 설정이다. 예를 들어 DB라는 이름으로 D1을 연결하면 Hono에서 c.env.DB로 접근할 수 있다. 로컬 실습과 운영 환경이 어느 DB를 가리키는지 먼저 확인한다.

Drizzle ORM은 코드에서 테이블 구조를 정의하고 쿼리를 작성할 때 쓴다. Zod는 입력값이 정해 둔 형식에 맞는지 실행 중에 확인한다. 숫자 500이 형식 검사를 통과해도 실제 포장에 500g이라고 적혀 있는지는 별도 검수가 필요하다.

> **NOTE · 복습** 사용자가 상품 페이지를 열면 Astro가 Hono에 상품을 요청하고 Hono는 D1에서 공개 가능한 정보를 조회한다. AI 에이전트는 같은 API를 직접 호출할 수 있다. 두 경로 모두 비공개 자료가 응답에 들어가기 전에 차단해야 한다.

## 다음 실습 제안

현재 가상 상품 한 건을 그대로 두고 Hono로 조회 경로를 만든다. 기존 테스트의 200·404와 JSON 형태가 유지되는지 먼저 확인한다. 그다음 Astro에서 무게를 표시하고 저장소를 연결한다.

