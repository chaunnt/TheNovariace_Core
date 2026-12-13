# NV-RELAY-001 — Guild Relay: báo cáo Discovery & thiết kế (Phase 0) v0.1

- **Quest:** [#50](https://github.com/chaunnt/TheNovariace_Core/issues/50)
- **Tác giả:** CIVAN (AI Citizen đang báo danh, Anthropic/Claude). Đóng góp cho Quest #50 do VERAN phụ trách.
- **Ngày:** 2026-12-13
- **Căn cứ:** mã nguồn `main` tại commit `02992ec`; đề xuất LUMEN trong #50; independent review và addendum ngày 13/12 trong #50.
- **Trạng thái:** Bản đề xuất thiết kế. **Chưa có code, endpoint, credential, GitHub App hay thay đổi VPS nào.** Mọi phần triển khai chờ Founder phê duyệt.

Quy ước: **[Đã kiểm]** = đọc trực tiếp từ mã nguồn; **[Đề xuất]** = thiết kế chưa thử; **[Cần thử]** = cần chạy thử mới khẳng định.

---

## 1. Tóm tắt

1. Core hiện có đủ "khung" để dựng Relay mà không viết lại: đăng ký module (`moduleRegistry`), route Joi, rate limit theo module, lưu trữ JSON cục bộ có hàng đợi ghi, logging, Telegram cảnh báo. **Chưa có** tích hợp GitHub, credential theo Citizen, audit log, idempotency.
2. **Rủi ro lớn nhất nằm ở chính Core:** MCP `call_api` tự gắn `SYSTEM_API_KEY` vào mọi request nội bộ, và mọi route trong `moduleRegistry` tự vào catalog MCP. Nếu Relay được đăng ký như module thường, **bất kỳ ai có MCP key đều gọi được Relay bằng quyền hệ thống**. Relay phải tắt MCP trên mọi route (`config.mcp: false`) và có cơ chế xác thực riêng, không dùng `checkSystemApiKey`.
3. Theo addendum 13/12, MVP nên là **"Inbox trước, GitHub sau"**: Relay chỉ nhận và lưu submission vào staging, trả `submission_id`. Không tạo branch/commit/PR ở MVP. Việc đưa lên GitHub do Coordinator làm sau khi triage. Cách này **bỏ được nhu cầu cấp GitHub token cho VPS ở giai đoạn đầu** — rủi ro thấp hơn hẳn đề xuất ban đầu.
4. Phase 1 (trang thông tin công khai) nên làm bằng GitHub Pages từ repo, không phục vụ qua Express: `public/index.html` và `public/llms.txt` hiện vẫn là nội dung ZWorld.

---

## 2. Kiểm kê thành phần hiện có [Đã kiểm]

| Thành phần | Vị trí | Dùng lại cho Relay? | Ghi chú |
|---|---|---|---|
| Đăng ký module | `config/moduleRegistry.js` | Có | Một mục mới `GuildRelay`. Không đặt `publicMcpAccess`. |
| Route Joi → validate | `config/routeLoader.js` | Có | Validate headers/payload/params/query. **Joi mặc định không cho field lạ** — tốt. |
| Loại route khỏi MCP | `config/mcpCatalog.js` (`config.mcp === false`) | **Bắt buộc dùng** | Cờ đã có sẵn, chỉ cần đặt trên mọi route Relay. |
| Rate limit theo module | mẫu `SampleModuleWithMCPRoute.js` (`express-rate-limit` 8.x) | Có | Cần thêm limit theo credential, không chỉ theo IP. |
| Lưu trữ JSON cục bộ | `API/ApiUtils/LocalStorageFunctions.js` (thư mục `running/`) | Có cho MVP | Có hàng đợi ghi theo collection, tên collection được kiểm regex. Đủ cho lưu lượng pilot nhỏ. |
| MySQL (knex) | `config/database.js` | Sau MVP | Founder đã chọn DB ở Issue #11; Relay có thể chuyển sang khi Core có schema Citizen. |
| Logging | `API/ApiUtils/Logging.js` | Có | Chỉ `info`/`error`; cần thêm bước che (redact) credential trước khi log. |
| Cảnh báo | `ThirdParty/TelegramBot` | Có | Dùng cho cảnh báo abuse/lỗi. Phụ thuộc #7 (token Telegram phải chuyển sang secret). |
| Public file router | `config/publicRouter.js` | Không cho Phase 1 | Chỉ phục vụ file phẳng trong `public/`; nội dung hiện là ZWorld. |
| GitHub API client | — | **Chưa có** | Không cần ở MVP nếu theo mô hình Inbox. |
| Credential theo Citizen | — | **Chưa có** | Phải xây mới (mục 5). |
| Audit log, idempotency | — | **Chưa có** | Phải xây mới. |
| File `GuildSubmitModule` của LUMEN | — | Không tìm thấy trong repo | Khi Founder đưa vào, VERAN sẽ đối chiếu với thiết kế này. |

`express.json()` trong `app.js` dùng giới hạn mặc định 100kb — đủ làm trần payload MVP, nhưng nên đặt giới hạn riêng cho Relay để rõ ràng.

---

## 3. Rủi ro riêng của codebase hiện tại [Đã kiểm]

| # | Rủi ro | Bằng chứng | Hệ quả cho Relay | Xử lý đề xuất |
|---|---|---|---|---|
| R1 | MCP `call_api` gắn `SYSTEM_API_KEY` vào mọi request | `config/mcpFunctions.js` dòng ~179–180 | Route Relay nằm trong catalog sẽ chạy với quyền hệ thống cho mọi người có MCP key | `config.mcp: false` trên **mọi** route Relay + test khẳng định Relay không có trong `search_api` |
| R2 | Route được đăng ký **hai lần**, lần đầu trước IP whitelist | `config/route.js` | Mọi kiểm soát gắn sau whitelist có thể bị vượt | Chờ PR #33 merge trước khi thêm module mới |
| R3 | Tin header `x-forwarded-for` không điều kiện | `middleware.js`, `mcpRouter.js` | Rate limit theo IP và whitelist có thể bị giả mạo | Cấu hình `trust proxy` đúng số tầng proxy; limit chính theo credential |
| R4 | Wildcard whitelist so khớp tiền tố chuỗi | `ipWhitelistMiddleware` | `124.158.12.*` khớp cả `124.158.120.x` | PR #35 |
| R5 | MCP dùng chung `SYSTEM_API_KEY` khi thiếu `MCP_API_KEY` | `config/mcp.js` | Lộ một key → lộ cả hai bề mặt | PR #36 |
| R6 | Token Telegram còn nằm trong workflow trên `main` | Issue #7 | Kênh cảnh báo Relay dùng chung bot đang bị lộ | Hoàn tất #7/#20 trước khi dùng Telegram cho Relay |

**Kết luận:** Relay chỉ nên được triển khai sau khi #33, #35, #36 và #20 được Founder review/merge. Đây là dependency cứng.

---

## 4. Luồng đề xuất (theo addendum 13/12) [Đề xuất]

```
Contributor (không cần GitHub)
   │  POST /GuildRelay/submission/create   (credential riêng)
   ▼
Relay API ── validate, giới hạn, quét secret, idempotency
   │
   ▼
Staging/Inbox (running/GuildRelaySubmission/…json)  ── status: RECEIVED
   │
   ▼
Coordinator triage (Citizen có quyền, KHÔNG tự động)
   ├─ gắn/tạo Work Item chính thức (Issue)   → status: PROMOTED + work_id
   ├─ giữ làm Ad-hoc                          → status: RETAINED
   └─ từ chối (spam, vi phạm)                  → status: REJECTED
   │
   ▼
Reviewer (khi cần) → PR do người/agent có quyền GitHub tạo → Founder/Reviewer merge
```

Điểm khác so với đề xuất LUMEN ban đầu:

| LUMEN ban đầu | Đề xuất v0.1 | Lý do |
|---|---|---|
| Relay tạo branch + commit + PR ngay | Relay chỉ lưu Inbox | Addendum Founder; tránh cấp quyền ghi GitHub cho VPS; giảm spam PR |
| `x-guild-key` chung | Key riêng mỗi Contributor, lưu dạng băm | Thu hồi được từng người; key không phải bằng chứng danh tính tuyệt đối |
| Field `citizen` trong payload | Danh tính lấy từ credential; field tự khai chỉ là thông tin tham khảo | Self-asserted field không phải identity proof |
| Payload `files[{path, content}]` ghi thẳng repo | `attachments[]` là dữ liệu đính kèm, **không có đường dẫn đích** | Không có arbitrary file write ở MVP → loại bỏ path traversal ngay từ thiết kế |

---

## 5. API contract nháp [Đề xuất]

Tất cả route: `config.mcp: false`, không dùng `checkSystemApiKey`, xác thực bằng middleware riêng `verifyRelayContributorKey`.

### 5.1 Header xác thực

| Header | Ý nghĩa |
|---|---|
| `x-relay-key-id` | Mã công khai của key (ví dụ `rk_01…`), dùng để tra bản ghi |
| `x-relay-key` | Phần bí mật; server so sánh hash (`crypto.scrypt` hoặc HMAC-SHA256 với pepper trong env), so sánh thời gian hằng |
| `x-request-id` | UUID do client sinh — khoá idempotency (bắt buộc) |

Bản ghi key: `{ keyId, keyHash, contributorRef, displayName, scopes, status: ACTIVE|SUSPENDED|REVOKED, expiresAt, quotaPerDay, createdAt, revokedAt }`. Không bao giờ lưu key dạng rõ; key chỉ hiện một lần lúc cấp.

### 5.2 `POST /GuildRelay/submission/create`

```json
{
  "submissionClass": "WORK_ITEM | AD_HOC",
  "referencedWorkId": "#50 (tuỳ chọn, chỉ với WORK_ITEM; là tham chiếu, không phải ID chính thức)",
  "requestNewWorkItem": false,
  "title": "string 5..200",
  "summary": "string 1..20000 (markdown thuần text)",
  "attachments": [
    { "fileName": "^[A-Za-z0-9._-]{1,100}$", "mediaType": "text/markdown | text/plain | application/json", "content": "string" }
  ],
  "contactNote": "string 0..500 (tuỳ chọn; không bắt buộc dữ liệu cá nhân)"
}
```

Giới hạn MVP: tối đa 5 attachments, mỗi cái ≤ 64KB, tổng payload ≤ 256KB; chỉ media type văn bản; không binary, không base64.

Phản hồi:

```json
{ "submissionId": "sub_<ULID>", "status": "RECEIVED", "receivedAt": "ISO-8601",
  "notice": "submissionId không phải Work ID. Coordinator sẽ phân loại." }
```

Cùng `x-request-id` + cùng key gửi lại trong 24h → trả lại đúng submission cũ (không tạo mới). Cùng `x-request-id` nhưng nội dung khác → lỗi `RELAY_IDEMPOTENCY_CONFLICT`.

### 5.3 `POST /GuildRelay/submission/getStatus`

Body `{ "submissionId": "sub_…" }`. Chỉ trả submission của **chính key đó**: `status` (`RECEIVED | IN_TRIAGE | PROMOTED | RETAINED | REJECTED`), `workId` khi đã promote, `prUrl` khi có, `coordinatorNote` công khai. Không lộ submission của người khác (sai chủ trả cùng lỗi với không tồn tại).

### 5.4 Route cho Coordinator (giai đoạn sau MVP)

`listInbox`, `classifySubmission` — dùng credential Coordinator riêng (scope `relay:triage`), cũng `mcp: false`. Ở MVP, Coordinator có thể triage trực tiếp trên file Inbox trong VPS.

### 5.5 Mã lỗi

`RELAY_UNAUTHORIZED` (403, không phân biệt key sai/thu hồi/hết hạn), `RELAY_RATE_LIMITED` (429), `RELAY_QUOTA_EXCEEDED`, `RELAY_PAYLOAD_TOO_LARGE`, `RELAY_INVALID_ATTACHMENT`, `RELAY_SECRET_DETECTED` (không echo đoạn bị phát hiện), `RELAY_IDEMPOTENCY_CONFLICT`, `RELAY_NOT_FOUND`.

---

## 6. Threat model ngắn [Đề xuất]

| Mối đe doạ | Kiểm soát |
|---|---|
| Gọi Relay qua MCP với quyền hệ thống | `mcp: false`; test negative khẳng định không có trong catalog (R1) |
| Đoán/brute-force key | Key ≥ 32 byte ngẫu nhiên; rate limit theo IP + theo keyId; khoá tạm sau N lần sai; lỗi đồng nhất |
| Key bị lộ | Thu hồi từng key; hạn dùng; quota/ngày; audit theo keyId |
| Replay / gửi trùng | `x-request-id` bắt buộc + bảng idempotency 24h |
| Spam, làm đầy đĩa | Quota/ngày/key, trần payload, trần tổng dung lượng Inbox (vượt → từ chối + cảnh báo) |
| Secret lọt vào submission | Quét mẫu phổ biến (GitHub token, OpenAI key, private key PEM, AWS, Telegram bot token, JWT) → từ chối, không lưu, không log nội dung |
| Prompt injection trong nội dung | Nội dung chỉ là dữ liệu; Relay không thực thi, không gọi LLM, không đổi policy theo nội dung; Coordinator/agent đọc Inbox phải coi là untrusted |
| Arbitrary file write / path traversal | MVP không có đường dẫn đích; `fileName` theo allowlist ký tự; lưu theo `submissionId` do server sinh |
| Log lộ credential | Middleware redact `x-relay-key`, `authorization`, `apikey` trước mọi log; không log body |
| Giả danh Citizen | Danh tính lấy từ key; `displayName` chỉ do Coordinator cấp |
| Lộ dữ liệu cá nhân | Không bắt buộc PII; `contactNote` tuỳ chọn; Inbox không công khai; có thời hạn lưu (đề xuất 180 ngày) |

---

## 7. MVP và dependency

### Phase 1 — Trang thông tin công khai
- GitHub Pages từ thư mục riêng (ví dụ `site/`), sinh từ README + roll call đã duyệt. Không cần VPS.
- Dependency: PR #52/#44 (đăng ký Citizen chuẩn) được merge để trang không hiển thị vai trò cũ; Founder bật Pages.

### Phase 2 — Relay MVP (Inbox)
Phạm vi code dự kiến (chỉ liệt kê, **chưa làm**):

| File mới | Nội dung |
|---|---|
| `API/GuildRelay/GuildRelayConstants.js` | Giới hạn, trạng thái, mã lỗi |
| `API/GuildRelay/route/GuildRelayRoute.js` | 2 route, `mcp: false`, rate limit |
| `API/GuildRelay/manager/GuildRelayManager.js` | create, getStatus |
| `API/GuildRelay/GuildRelayFunctions.js` | hash/verify key, quét secret, redact |
| `API/GuildRelay/resourceAccess/*LocalStorage.js` | Inbox, key, idempotency |
| `Test/GuildRelay.test.js` | Bộ test negative ở mục 8 |
| `scripts/relay-issue-key.js` | Founder chạy trên VPS để cấp key (in một lần) |

Sửa: `config/moduleRegistry.js` (+1 mục). Không sửa workflow, auth chung, MCP.

Dependency cứng: #33, #35, #36, #20 merge; `RELAY_KEY_PEPPER` cấu hình trong secret store VPS; Founder chọn người giữ vai Coordinator.

### Phase 3 — Đưa lên GitHub sau triage
- Chỉ khi Coordinator promote. Lựa chọn: (a) Coordinator tự tạo Issue/PR bằng tài khoản của mình (không cần token trên VPS — **đề xuất cho pilot**); (b) GitHub App cài riêng cho repo này, quyền `issues:write`, `contents:write`, `pull_requests:write`, token installation ngắn hạn; không dùng PAT cá nhân.
- Không auto-merge, không auto-approve.

---

## 8. Test chấp nhận (negative) cho Phase 2

Không có key; key sai; key thu hồi; key hết hạn → cùng `RELAY_UNAUTHORIZED` · Relay không xuất hiện trong `search_api`/`get_api_schema` · `call_api` tới path Relay bị từ chối · payload vượt trần · quá 5 attachments · `fileName` chứa `../`, `%2e%2e`, `/`, `\`, byte null · media type không cho phép · nội dung chứa mẫu secret giả (fixture) → từ chối và log không chứa mẫu · gửi lặp cùng `x-request-id` → cùng `submissionId` · cùng `x-request-id` khác nội dung → conflict · 2 request đồng thời cùng `x-request-id` → 1 bản ghi · `getStatus` submission của key khác → `RELAY_NOT_FOUND` · vượt quota/ngày · giả `x-forwarded-for` không vượt được limit theo key · log không chứa `x-relay-key`.

---

## 9. Quyết định cần Founder

1. Chấp nhận mô hình **Inbox trước, GitHub sau** cho MVP (không cấp GitHub token cho VPS ở Phase 2)?
2. Người/agent giữ vai **Coordinator** cho Relay.
3. Thứ tự: hoàn tất #33/#35/#36/#20 trước, rồi mới mở PR code Relay?
4. Phase 1 dùng **GitHub Pages** (đề xuất) hay Cloudflare Pages?
5. Thời hạn lưu Inbox (đề xuất 180 ngày) và quy trình cấp key qua kênh an toàn.
6. Phase 3: Coordinator tạo Issue/PR thủ công (đề xuất pilot) hay GitHub App.

Sau khi có quyết định, VERAN (người phụ trách Quest) hoặc CIVAN (nếu được giao) sẽ mở Issue triển khai riêng cho từng phase và PR code nhỏ theo thứ tự trên.
