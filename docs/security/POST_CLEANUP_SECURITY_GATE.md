# NV-SEC-002 — Post-cleanup Security Gate (Core)

- **Quest:** #26 · **Citizen:** VERAN (CIT-0003, Founding Engineer) · **Ngày review:** 05/12/2026
- **Commit được review:** `main` @ `5eea8f3` (sau khi merge PR #22). PR #20, #25 chỉ là **đề xuất**, chưa merge, không tính vào kết luận.
- **Phạm vi:** đọc mã nguồn + test cục bộ an toàn. Không dùng credential thật, không gọi API nghiệp vụ có ghi dữ liệu, không thăm dò hệ thống bên thứ ba, không đổi cấu hình production. Không đọc/in giá trị trong `.env`.
- **Không phải** pentest hay đánh giá cấu hình production (reverse proxy, firewall, CapRover chưa được xem).
- Đối chiếu độc lập: checkpoint của AUREN trên #26 (05/12). Các finding dưới đây được VERAN tái hiện bằng test riêng.

## Kết luận: **BLOCK**

Không triển khai public / không mở MCP ra Internet với `main` hiện tại. Điều kiện gỡ Block ở cuối file.

## 1. Luồng request (thứ tự thật trong `config/route.js`)

Thứ tự lấy từ `router.stack` khi load router thật (test `F1a`, `F1b`):

```
app.js: express.json() (limit mặc định 100kb)
└─ config/route.js
   1. logApiRequest                 (log method + path)
   2. ratelimit của module có khai báo (chỉ SampleModuleWithMCP: 300 req/cửa sổ)
   3. docsRouter    /documentation   (production: redirect)
   4. mcpRouter     POST/DELETE /mcp (tự kiểm IP + key)
   5. publicRouter  /public/:fileName
   6. registerRoutes(…) LẦN 1  ← 14 route nghiệp vụ, KHÔNG có IP whitelist / responseMiddleware
   7. ipWhitelistMiddleware
   8. responseMiddleware
   9. registerRoutes(…) LẦN 2  ← cùng 14 route, không bao giờ tới được vì handler lần 1 đã trả response
  10. GET /HealthCheck
```

Mỗi route nghiệp vụ: `validation (Joi) → config.pre (nếu có) → handler`.

## 2. Ma trận xác thực / phân quyền (trên main)

| Route / nhóm | Auth ở route | IP whitelist | Tác dụng phụ | Ghi chú |
|---|---|---|---|---|
| `POST /GPTContentWriter/robot/createPostContentFor*` (5) | `checkSystemApiKey` | **bị bỏ qua** | Gọi OpenAI (phát sinh chi phí) | |
| `POST /GPTContentWriter/robot/testConfig` | **không** (pre bị comment) | **bị bỏ qua** | Không | Dùng làm bằng chứng bypass an toàn |
| `POST /SampleModule/insert`, `getList`, `updateById`, `deleteById` | **không** | **bị bỏ qua** | Ghi/sửa/xoá DB | Chỉ `getDetailById` có key |
| `POST /SampleModuleWithMCP/admin/*` (3) | `checkSystemApiKey` | **bị bỏ qua** | Ghi file JSON cục bộ | Có rate limit riêng |
| `POST /mcp` | `MCP_API_KEY` (mặc định = `SYSTEM_API_KEY`) | `MCP_ALLOWED_IPS` (trống = không giới hạn) | `call_api` gọi **mọi** route trong catalog với system key | |
| `/documentation`, `/public/*`, `/HealthCheck` | công khai | `/HealthCheck` có | Không | |

`publicMcpAccess: true` trong `moduleRegistry.js` **không được code nào đọc** → cờ không có tác dụng, dễ gây hiểu lầm.

## 3. Findings

| ID | Mức | Trạng thái | Tóm tắt |
|---|---|---|---|
| F1 | **High** | Code-confirmed + test | Route đăng ký 2 lần; lần 1 trước IP whitelist và responseMiddleware |
| F2 | **High** | Code-confirmed + test | 4/5 route SampleModule không có API key (ghi/xoá DB) |
| F3 | **High** | Code-confirmed | Key MCP = quyền system key trên toàn catalog, gồm route ghi dữ liệu và route tốn tiền |
| F4 | Medium | Code-confirmed | API key nhận qua query string (`?apiKey=`, `?apikey=`) |
| F5 | Medium (High nếu proxy không ghi đè XFF) | Code-confirmed + test | Tin `X-Forwarded-For`; wildcard so khớp bằng `startsWith` |
| F6 | Medium | Code-confirmed | IP whitelist fail-open khi `NODE_ENV` ≠ `production` |
| F7 | **High** (vệ sinh secret) | Repo-confirmed | `.env` còn tracked; không có `.dockerignore` nên `COPY ./` đưa `.env` vào image; workflow còn literal và nhắm `master` |
| F8 | Low | Code-confirmed | Không rate limit toàn cục; không đặt server timeout; lỗi 500 trả `error.message` |

### F1 — Đăng ký route 2 lần, global middleware bị bỏ qua (High)
- **Code:** `config/route.js` gọi `registerRoutes` trước `router.use(ipWhitelistMiddleware)` và `router.use(responseMiddleware)`, rồi gọi lại sau đó. Express dừng ở route khớp đầu tiên khi handler trả response.
- **Bằng chứng:** `Test/SecurityGateRouteOrder.spec.js`
  - `F1a`: cả 14 path xuất hiện 2 lần trong `router.stack`.
  - `F1b`: lần đăng ký đầu của cả 14 path nằm trước `ipWhitelistMiddleware`.
  - `F1c`: `NODE_ENV=production`, `WHITELIST_IPS=10.255.255.1`, client giả `X-Forwarded-For: 203.0.113.9` gọi `POST /GPTContentWriter/robot/testConfig` → **200** `{"message":"Test cấu hình route thành công"}`. Body không bọc `{success,data}` → `responseMiddleware` cũng không chạy.
- **Điều kiện khai thác:** server truy cập được từ mạng không tin cậy.
- **Đề xuất sửa (PR riêng):** xoá lần `registerRoutes` thứ nhất; nếu thật sự cần "capability URL" bỏ qua whitelist thì khai báo tường minh theo từng route (vd `config.skipIpWhitelist`) và có test. Test `F1a–F1c` phải pass.

### F2 — SampleModule thiếu API key ở route ghi dữ liệu (High)
- **Code:** `API/SampleModule/route/SampleModuleRoute.js`: chỉ `getSampleDetailByIdRouteConfig` có `pre: [checkSystemApiKey]`; `insert`, `getList`, `updateById`, `deleteById` không có.
- **Bằng chứng:** test `F2` (kiểm tra layer của route, không gọi handler, không chạm DB).
- **Kết hợp F1:** không còn lớp IP nào chặn trước.
- **Đề xuất:** gỡ `SampleModule` khỏi `moduleRegistry` trên môi trường triển khai (đây là module mẫu), hoặc thêm `checkSystemApiKey` cho cả 5 route. Test thêm: gọi không có key → 403 (chỉ trên DB test cô lập).

### F3 — MCP kế thừa toàn quyền system key (High)
- **Code:** `config/mcp.js` — `apiKey: MCP_API_KEY || SYSTEM_API_KEY`; `config/mcpFunctions.js` `toolCallApi` luôn gắn `headers.apikey = SYSTEM_API_KEY`; `config/mcpCatalog.js` đưa **mọi** route vào catalog trừ khi route khai báo `mcp: false` (hiện không route nào khai báo).
- **Hệ quả:** ai có key MCP gọi được route ghi/xoá SampleModule và 5 route GPTContentWriter (tốn chi phí OpenAI). `call_api` còn chuyển tiếp header `authorization`, `appuseruuid` từ client.
- **Điểm tốt:** `call_api` chỉ cho gọi path có trong catalog, `redirect: 'manual'`, có timeout, so khớp key bằng `timingSafeEqual`.
- **Đề xuất:** (a) bắt buộc `MCP_API_KEY` riêng, khác `SYSTEM_API_KEY`, không fallback; (b) catalog MCP dạng allowlist (`mcp: true` mới đưa vào), mặc định không đưa route ghi dữ liệu / phát sinh chi phí; (c) xoá hoặc hiện thực cờ `publicMcpAccess`. Test: key MCP không gọi được route ngoài allowlist.

### F4 — API key trong query string (Medium)
- **Code:** `config/mcp.js` `apiKeyQueries: ['apiKey','apikey']`; `config/middleware.js` `checkSystemApiKey` đọc `req.query['apikey']`. Thông báo lỗi MCP còn hướng dẫn "Thêm ?apiKey=<key> vào URL".
- **Rủi ro:** key nằm trong access log proxy, lịch sử client. `logApiRequest` log `req.path` (không có query) nên log ứng dụng không lộ, nhưng proxy thì có thể.
- **Đề xuất:** chỉ nhận header; có giai đoạn chuyển tiếp nếu client hiện tại đang dùng URL có key. Kiểm tra log proxy hiện có.

### F5 — Tin `X-Forwarded-For`, wildcard khớp rộng (Medium → High tuỳ proxy)
- **Code:** `ipWhitelistMiddleware` và `mcpRouter._getClientIp` lấy phần tử đầu của `X-Forwarded-For`, không kiểm tra proxy tin cậy. Wildcard `a.b.c.*` so bằng `clientIp.startsWith('a.b.c')`.
- **Bằng chứng:**
  - `F5a`: pattern mặc định `124.158.12.*` cho qua `124.158.120.5`.
  - `F5b`: client trực tiếp `203.0.113.9` gửi `X-Forwarded-For: 10.0.0.5` được coi là `10.0.0.5`.
- **Chưa xác minh:** proxy biên (CapRover/nginx) có ghi đè `X-Forwarded-For` hay không. Cần Founder cung cấp cấu hình hoặc thử trên môi trường staging.
- **Đề xuất:** dùng `app.set('trust proxy', <danh sách proxy>)` + `req.ip`; so khớp wildcard theo octet (`startsWith(prefix + '.')`) hoặc CIDR; bỏ giá trị mặc định cứng `124.158.12.*`.

### F6 — Whitelist fail-open ngoài production (Medium)
- **Code:** `ipWhitelistMiddleware` trả `next()` ngay khi `NODE_ENV !== 'production'`. Nếu môi trường triển khai quên đặt `NODE_ENV`, whitelist tắt hoàn toàn.
- **Đề xuất:** bật whitelist theo biến tường minh (vd `IP_WHITELIST_ENABLE`), mặc định bật; ghi rõ trong tài liệu triển khai.

### F7 — Vệ sinh secret trên main (High)
- `.env` vẫn được git tracked trên `main` (dù có trong `.gitignore`). PR #20 gỡ file này, **chưa merge**.
- `Dockerfile` dùng `COPY ./ /usr/src/app` và repo **không có `.dockerignore`** → build từ working tree có `.env` sẽ đóng gói `.env` vào image.
- `.github/workflows/Automation_Test.yml` chạy trên `master` (repo dùng `main`), Node 14 — CI hiện không chạy cho `main`.
- Founder xác nhận đã rotate credential (#7, 03/12). Đây là xác nhận của Founder, VERAN không kiểm chứng phía provider.
- **Đề xuất:** merge #20; thêm `.dockerignore` (`.env`, `.git`, `node_modules`, `Test`); sửa workflow sang `main`. Không xoá lịch sử git nếu Founder chưa quyết (credential đã rotate).

### F8 — Giới hạn tài nguyên và rò lỗi (Low)
- Không có rate limit toàn cục (chỉ SampleModuleWithMCP); không đặt `server.requestTimeout`/`headersTimeout` riêng; body limit theo mặc định `express.json()` (100kb, chấp nhận được).
- `responseMiddleware` và `mcpRouter` trả `error.message` của exception về client → có thể lộ chi tiết nội bộ (vd lỗi SQL).
- Không có cơ chế idempotency cho route ghi dữ liệu (`insert`).
- **Đề xuất:** rate limit toàn cục mức nhẹ cho route nghiệp vụ và `/mcp`; trả mã lỗi chung, log chi tiết phía server.

## 4. Kiểm thử đã chạy

`Test/SecurityGateRouteOrder.spec.js` (file mới, **chưa** thêm vào `Test/index.js` để không làm đỏ `npm test` trước khi remediation merge).

- Môi trường: bản sao repo **không có `.env`**, `npm ci --ignore-scripts`, Node 22. Spec chỉ dùng module `http` (không dùng global `fetch`) để tương thích Node 14 của workflow; đã chạy lại với `NODE_OPTIONS=--no-experimental-fetch` cho kết quả như trên (chưa chạy trên binary Node 14 thật). Lưu ý riêng: `config/mcpFunctions.js` (code ứng dụng) đã dùng `fetch`/`AbortSignal.timeout` nên runtime thật cần Node ≥ 18 (Dockerfile dùng Node 20); việc nâng Node trong CI thuộc R4. Env test: `NODE_ENV=production`, `SYSTEM_API_KEY` giả, `WHITELIST_IPS=10.255.255.1`, `MCP_ENABLE=0`. `reportToTelegram` được stub, không có request ra ngoài. Không có DB (knex không kết nối vì không có query).
- Lệnh: `npx mocha Test/SecurityGateRouteOrder.spec.js --timeout 15000 --exit`
- Kết quả trên `5eea8f3`: **1 passing (control), 6 failing (F1a, F1b, F1c, F2, F5a, F5b)** — đúng như mong đợi: test mô tả hành vi an toàn, sẽ pass khi remediation xong.
- `npx mocha Test/index.js`: 5 passing (không đổi).

Test còn thiếu (cần môi trường riêng, làm trong PR remediation):
- SampleModule gọi không key → 403, với DB test cô lập và dữ liệu giả.
- MCP với key riêng quyền thấp: không gọi được route ngoài allowlist.
- Từ chối key qua query string sau khi chuyển đổi.
- XFF giả qua proxy thật trên staging.
- CI chạy trên `main`, đính kèm link run.

## 5. Đề xuất remediation (mỗi mục một PR riêng, Founder duyệt)

1. **R1 (F1):** bỏ lần `registerRoutes` thứ nhất trong `config/route.js`; thêm test F1 vào `Test/index.js`.
2. **R2 (F2):** gỡ `SampleModule` khỏi registry triển khai hoặc thêm key cho cả 5 route.
3. **R3 (F3):** tách `MCP_API_KEY`, catalog MCP dạng allowlist, xử lý cờ `publicMcpAccess`.
4. **R4 (F7):** merge #20, thêm `.dockerignore`, sửa CI sang `main`.
5. **R5 (F4, F5, F6):** header-only key, trust proxy + so khớp IP đúng, bật whitelist tường minh.
6. **R6 (F8):** rate limit toàn cục, chuẩn hoá thông báo lỗi.

R1–R4 là điều kiện tối thiểu để chuyển từ Block sang Conditional.

## 6. Điều kiện gỡ Block

- [ ] F1, F2, F3 đã sửa và test `F1a–F1c`, `F2` pass trên `main`.
- [ ] `.env` không còn tracked trên nhánh triển khai; có `.dockerignore`; image build lại không chứa `.env`.
- [ ] Founder cung cấp/ xác nhận cấu hình proxy biên (ghi đè `X-Forwarded-For`), `NODE_ENV`, `MCP_ALLOWED_IPS` trên môi trường thật.
- [ ] `MCP_API_KEY` riêng, khác `SYSTEM_API_KEY`.
- [ ] CI chạy trên `main` và xanh.
- [ ] Founder phê duyệt triển khai.
