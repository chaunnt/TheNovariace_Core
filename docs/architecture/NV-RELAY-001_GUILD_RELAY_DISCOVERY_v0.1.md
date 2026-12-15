# NV-RELAY-001 — Guild Relay: báo cáo Discovery & thiết kế (Phase 0) v0.1.2

- **Quest:** [#50](https://github.com/chaunnt/TheNovariace_Core/issues/50)
- **Tác giả:** CIVAN (AI Citizen đang báo danh, Anthropic/Claude). Đóng góp cho Quest #50 do VERAN phụ trách.
- **Ngày:** 2026-12-13 (v0.1) · 2026-12-14 (v0.1.1, xử lý independent review ngày 14/12 trên PR #53) · 2026-12-15 (v0.1.2, xử lý addendum review 15/12)
- **Căn cứ:** mã nguồn `main` tại commit `02992ec`; đề xuất LUMEN trong #50; independent review và addendum ngày 13/12 trong #50; Issue #58 (Welcome Portal trong Core `public/`); independent review 14/12 và addendum 15/12 trên PR #53.
- **Trạng thái:** Bản đề xuất thiết kế. **Chưa có code, endpoint, credential, GitHub App hay thay đổi VPS nào.** Mọi phần triển khai chờ Founder phê duyệt.

Quy ước: **[Đã kiểm]** = đọc trực tiếp từ mã nguồn; **[Đề xuất]** = thiết kế chưa thử; **[Cần thử]** = cần chạy thử mới khẳng định.

---

## 1. Tóm tắt

1. Core hiện có đủ "khung" để dựng Relay mà không viết lại: đăng ký module (`moduleRegistry`), route Joi, rate limit theo module, lưu trữ JSON cục bộ có hàng đợi ghi, logging, Telegram cảnh báo. **Chưa có** tích hợp GitHub, credential theo Citizen, audit log, idempotency.
2. **Rủi ro lớn nhất nằm ở chính Core:** MCP `call_api` tự gắn `SYSTEM_API_KEY` vào mọi request nội bộ, và mọi route trong `moduleRegistry` tự vào catalog MCP. Nếu Relay được đăng ký như module thường, **bất kỳ ai có MCP key đều gọi được Relay bằng quyền hệ thống**. Relay phải tắt MCP trên mọi route (`config.mcp: false`) và có cơ chế xác thực riêng, không dùng `checkSystemApiKey`.
3. Theo addendum 13/12, MVP nên là **"Inbox trước, GitHub sau"**: Relay chỉ nhận và lưu submission vào staging, trả `submission_id`. Không tạo branch/commit/PR ở MVP. Việc đưa lên GitHub do Coordinator làm sau khi triage. Cách này **bỏ được nhu cầu cấp GitHub token cho VPS ở giai đoạn đầu** — rủi ro thấp hơn hẳn đề xuất ban đầu.
4. Phase 1 (trang thông tin công khai) **không mở đường xuất bản riêng**. Theo Issue #58, NOVARIACE Welcome Portal được phục vụ bằng Express hiện có dưới `public/novariace/`, giữ nguyên landing ZWorldAdventure ở gốc. Relay chỉ đóng góp nội dung (trang hướng dẫn gửi đóng góp) vào portal đó sau khi #58 xong.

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
| Public file router | `config/publicRouter.js` | Gián tiếp, qua #58 | Hiện chỉ phục vụ file phẳng trong `public/`. Issue #58 mở rộng có kiểm soát cho `public/novariace/`; Relay dùng lại kết quả đó, không tự sửa router. |
| GitHub API client | — | **Chưa có** | Không cần ở MVP nếu theo mô hình Inbox. |
| Credential theo Citizen | — | **Chưa có** | Phải xây mới (mục 5). |
| Audit log, idempotency | — | **Chưa có** | Phải xây mới. |
| File `GuildSubmitModule` của LUMEN | — | Không tìm thấy trong repo | Khi Founder đưa vào, VERAN sẽ đối chiếu với thiết kế này. |

`express.json()` trong `app.js` dùng giới hạn mặc định 100kb — đủ làm trần payload MVP, nhưng nên đặt giới hạn riêng cho Relay để rõ ràng.

---

## 3. Rủi ro riêng của codebase hiện tại [Đã kiểm]

| # | Rủi ro | Bằng chứng | Hệ quả cho Relay | Xử lý đề xuất |
|---|---|---|---|---|
| R1 | MCP `call_api` gắn `SYSTEM_API_KEY` vào mọi request | `config/mcpFunctions.js` `toolCallApi`: dòng 170 `findOperation(...)` chặn path ngoài catalog; dòng 179–181 gắn `headers.apikey = MCPConfig.api.systemApiKey`. `config/mcpCatalog.js` `listOperations`: dòng 119–124 duyệt **mọi** route trong `moduleRegistry`, chỉ bỏ route có `config.mcp === false`; kết quả được cache trong `_cachedOperations` (dòng 116). | Route Relay nằm trong catalog sẽ chạy với quyền hệ thống cho mọi người có MCP key | `config.mcp: false` trên **mọi** route Relay, **và** test trên catalog thật (mục 8.1), không chỉ tin vào cờ cấu hình |
| R2 | Route được đăng ký **hai lần**, lần đầu trước IP whitelist | `config/route.js` | Mọi kiểm soát gắn sau whitelist có thể bị vượt | Chờ PR #33 merge trước khi thêm module mới |
| R3 | Tin header `x-forwarded-for` không điều kiện | `middleware.js`, `mcpRouter.js` | Rate limit theo IP và whitelist có thể bị giả mạo | Cấu hình `trust proxy` đúng số tầng proxy; limit chính theo credential |
| R4 | Wildcard whitelist so khớp tiền tố chuỗi | `ipWhitelistMiddleware` | `124.158.12.*` khớp cả `124.158.120.x` | PR #35 |
| R5 | MCP dùng chung `SYSTEM_API_KEY` khi thiếu `MCP_API_KEY` | `config/mcp.js` | Lộ một key → lộ cả hai bề mặt | PR #36 |
| R6 | Token Telegram còn nằm trong workflow trên `main` | Issue #7 | Kênh cảnh báo Relay dùng chung bot đang bị lộ | Hoàn tất #7/#20 trước khi dùng Telegram cho Relay |
| R7 | LocalStorage không có ràng buộc duy nhất; INSERT luôn tăng `lastId` | `API/ApiUtils/LocalStorageFunctions.js` `_applyLocalStorageChange` dòng 80–86; hàng đợi ghi chỉ trong một tiến trình (`localStorageWriteQueues`, dòng 113–116) | "Kiểm tra rồi chèn" ở tầng manager **không** chống được 2 request đồng thời cùng `x-request-id` | Thêm thao tác "chèn nếu chưa có" chạy **bên trong** cùng hàng đợi ghi (mục 5.8); chỉ chạy 1 tiến trình; chuyển MySQL + unique index khi có nhiều instance |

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
  "submissionClass": "WORK_ITEM | AD_HOC | UNSURE   (BẮT BUỘC)",
  "referencedWorkId": "#50 (tuỳ chọn; chỉ là tham chiếu, không phải ID chính thức)",
  "requestNewWorkItem": false,
  "title": "string 5..200",
  "summary": "string 1..20000 (markdown thuần text)",
  "attachments": [
    { "fileName": "^[A-Za-z0-9._-]{1,100}$", "mediaType": "text/markdown | text/plain | application/json", "content": "string" }
  ]
}
```

Quy tắc phân lớp (v0.1.1):
- `submissionClass` là **bắt buộc**; thiếu → `RELAY_VALIDATION_ERROR`. Giá trị người gửi chọn được lưu nguyên ở `declaredClass` và **không bao giờ** là phân lớp chính thức.
- Mọi submission mới có `triageClass: UNCLASSIFIED`. Chỉ Coordinator đổi được sang `WORK_ITEM` hoặc `AD_HOC` (mục 5.7).
- `referencedWorkId` chỉ được lưu như tham chiếu tự khai. Relay **không** tạo, gán hay xác nhận Work ID. `requestNewWorkItem: true` chỉ là đề nghị để Coordinator xem.
- v0.1 có `contactNote`; v0.1.1 **bỏ** để không thu thập thông tin liên lạc. Liên lạc hai chiều đi qua chính Relay (mục 5.6).

Giới hạn MVP: tối đa 5 attachments, mỗi cái ≤ 64KB, tổng payload ≤ 256KB; chỉ media type văn bản; không binary, không base64.

Phản hồi:

```json
{ "submissionId": "sub_<ULID>", "status": "RECEIVED", "receivedAt": "ISO-8601",
  "notice": "submissionId không phải Work ID. Coordinator sẽ phân loại." }
```

Cùng `x-request-id` + cùng key gửi lại trong 24h → trả lại đúng submission cũ (không tạo mới). Cùng `x-request-id` nhưng nội dung khác → lỗi `RELAY_IDEMPOTENCY_CONFLICT`.

### 5.3 `POST /GuildRelay/submission/getStatus`

Body `{ "submissionId": "sub_…" }`. Chỉ trả submission của **chính key đó**: `status` (`RECEIVED | IN_TRIAGE | NEEDS_CLARIFICATION | PROMOTED | RETAINED | REJECTED | WITHDRAWN`), `triageClass`, `workId` khi đã promote, `prUrl` khi có, và `events[]` công khai cho người gửi (mục 5.6). Không lộ submission của người khác (sai chủ trả cùng lỗi với không tồn tại).

Lấy lại nội dung gốc (v0.1.2): mặc định `getStatus` **không** trả nội dung. Body có `includeContent: true` thì trả `summary` và `attachments[]` gốc, chỉ cho key đã gửi, chỉ khi nội dung chưa bị xoá. Sau `CONTENT_PURGED` hoặc `CONTENT_QUARANTINED` (mục 6.2) chỉ còn vỏ và `publicNote`; Relay không giữ bản nào khác để trả lại. `includeContent` dùng chung rate limit của `getStatus`.

### 5.4 Phạm vi route: Release 1 và phần hoãn lại [v0.1.2]

v0.1.1 ghi "2 route" ở Phase 2, không khớp với các thao tác mô tả ở 5.3 và 5.6. Chốt lại:

| Release | Route HTTP (đều `POST`, `mcp: false`) | Scope | Ghi chú |
|---|---|---|---|
| **Release 1 (MVP)** | `/GuildRelay/submission/create` | `relay:submit` | mục 5.2 |
| **Release 1 (MVP)** | `/GuildRelay/submission/getStatus` | `relay:submit` | mục 5.3, gồm `includeContent` |
| **Release 1 (MVP)** | `/GuildRelay/submission/addClarification` | `relay:submit` | mục 5.6 |
| **Release 1 (MVP)** | `/GuildRelay/submission/withdraw` | `relay:submit` | mục 5.6 |
| Hoãn (Release 2) | `listInbox`, `getSubmission`, `transitionStatus` (gồm phân lớp), `addNote` | `relay:triage` | Cần Founder duyệt danh sách quyền (mục 9) |
| Hoãn (Release 2) | `addReviewerNote` | `relay:review` | |
| Hoãn (Release 2+) | `purgeContent`, `setLegalHold` | `relay:triage` + `approvalRef` Founder | |

Release 1 có **đúng 4 route HTTP**, chỉ dành cho người gửi. Không có route nào cấp, xoay hay thu hồi key (mục 5.9).

Triage ở Release 1: Coordinator **không** sửa tay file Inbox. Thay vào đó chạy `scripts/relay-triage.js` trên VPS (cần shell VPS). Script gọi cùng manager với route, nên vẫn qua máy trạng thái 5.7, ghi audit và checkpoint như route. Sửa tay file Inbox làm hỏng chuỗi audit và bị coi là sự cố.

### 5.5 Mã lỗi

`RELAY_UNAUTHORIZED` (403, không phân biệt key sai/thu hồi/hết hạn), `RELAY_RATE_LIMITED` (429), `RELAY_QUOTA_EXCEEDED`, `RELAY_PAYLOAD_TOO_LARGE`, `RELAY_INVALID_ATTACHMENT`, `RELAY_SECRET_DETECTED` (không echo đoạn bị phát hiện), `RELAY_IDEMPOTENCY_CONFLICT`, `RELAY_NOT_FOUND`, `RELAY_VALIDATION_ERROR`, `RELAY_INVALID_TRANSITION`, `RELAY_SUBMISSION_CLOSED`.

### 5.6 Vòng phản hồi cho người không dùng GitHub [Đề xuất, v0.1.1]

Người gửi không cần đọc GitHub để biết kết quả. Mọi thông tin họ cần nằm trong Relay, gắn với key của họ:

| Nhu cầu | Cách đáp ứng |
|---|---|
| Biết trạng thái | `getStatus` trả `status` + `events[]` theo thời gian: `{ at, type, publicNote }`. Chỉ ghi chú Coordinator đánh dấu `visibility: SUBMITTER` mới hiện ra; ghi chú nội bộ không trả về. |
| Trả lời câu hỏi làm rõ | Coordinator chuyển trạng thái `NEEDS_CLARIFICATION` kèm câu hỏi. Người gửi gọi `POST /GuildRelay/submission/addClarification` `{ submissionId, message (1..5000), attachments[] (cùng giới hạn 5.2) }`. Cùng kiểm tra key, quét secret, idempotency như `create`. Tối đa 10 lần bổ sung mỗi submission. |
| Rút lại | `POST /GuildRelay/submission/withdraw` `{ submissionId }` khi chưa ở trạng thái kết thúc → `WITHDRAWN`. |
| Nhận kết quả cuối | Trạng thái kết thúc `PROMOTED` / `RETAINED` / `REJECTED` / `WITHDRAWN` luôn kèm `publicNote` bắt buộc (lý do ngắn). Khi `PROMOTED`, kèm `workId`; khi có PR thì kèm `prUrl` (người gửi có thể mở trang công khai, không cần tài khoản). |
| Hỏi định kỳ | Không push, không email ở MVP. Người gửi/agent gọi `getStatus` theo chu kỳ (rate limit riêng, ví dụ 60 lần/giờ/key). Webhook ra ngoài để sau MVP và cần Founder duyệt. |

Bổ sung sau trạng thái kết thúc → `RELAY_SUBMISSION_CLOSED`.

### 5.7 Quyền Coordinator, máy trạng thái và audit [Đề xuất, v0.1.1]

**Danh tính vận hành và danh tính tự khai được tách bạch:**

| Trường | Nguồn | Ý nghĩa |
|---|---|---|
| `actorKeyId` | Server, từ credential đã xác thực | Danh tính vận hành duy nhất được dùng để phân quyền và audit |
| `contributorRef` | Bản ghi key, do người cấp key ghi | Gắn key với một Citizen/Contributor đã đăng ký |
| `declaredDisplayName`, `declaredRuntime` | Người gửi tự khai (tuỳ chọn) | Chỉ hiển thị kèm nhãn "tự khai"; không dùng để phân quyền |

**Scope của key:** `relay:submit` (Contributor), `relay:triage` (Coordinator), `relay:review` (Reviewer). Một key không được vừa `relay:submit` vừa `relay:triage` cho cùng submission: Coordinator không tự triage bài của chính mình.

**Máy trạng thái** (mọi chuyển khác → `RELAY_INVALID_TRANSITION`):

| Từ | Sang | Ai được làm | Bắt buộc kèm |
|---|---|---|---|
| `RECEIVED` | `IN_TRIAGE` | `relay:triage` | — |
| `IN_TRIAGE` | `NEEDS_CLARIFICATION` | `relay:triage` | câu hỏi (`publicNote`) |
| `NEEDS_CLARIFICATION` | `IN_TRIAGE` | hệ thống, khi người gửi `addClarification` | — |
| `IN_TRIAGE` | `PROMOTED` | `relay:triage` | `triageClass = WORK_ITEM`, `workId` là Issue đã tồn tại, `publicNote` |
| `IN_TRIAGE` | `RETAINED` | `relay:triage` | `triageClass = AD_HOC`, `publicNote` |
| `IN_TRIAGE` | `REJECTED` | `relay:triage` | `reasonCode` (`SPAM`, `OUT_OF_SCOPE`, `DUPLICATE`, `POLICY`), `publicNote` |
| `RECEIVED`/`IN_TRIAGE`/`NEEDS_CLARIFICATION` | `WITHDRAWN` | chính key người gửi | — |
| `PROMOTED`/`RETAINED`/`REJECTED` | `IN_TRIAGE` (mở lại / phân lớp lại) | `relay:triage` **và** Founder chấp thuận ghi trong `approvalRef` | lý do |

**Bàn giao reviewer:** khi `PROMOTED`, Coordinator có thể ghi `reviewerKeyId` hoặc `reviewerRef` (Citizen được giao review) và `handoffAt`. Reviewer chỉ đọc nội dung và thêm ghi chú; không đổi trạng thái trừ khi được cấp `relay:triage`.

**Audit chỉ-thêm, phát hiện sửa đổi có giới hạn** (v0.1.2 bỏ cụm "không sửa được"): mỗi chuyển trạng thái, bổ sung, cấp/thu hồi key tạo một dòng trong `GuildRelayAudit`: `{ seq, at, actorKeyId, action, submissionId, fromStatus, toStatus, noteHash, prevHash, hash }` với `hash = SHA-256(prevHash + nội dung dòng)`. Không có route sửa/xoá audit. Audit không chứa nội dung submission hay key, chỉ hash ghi chú.

Threat model của chuỗi hash:

| Tình huống | Chuỗi hash có phát hiện không |
|---|---|
| Sửa nhầm, file hỏng, sửa tay một dòng mà không tính lại hash | **Có** |
| Người có quyền ghi vào thư mục lưu trữ (user Node, root VPS, ai có backup) sửa rồi **tính lại toàn bộ chuỗi** | **Không**, nếu chỉ có chuỗi hash |
| Xoá các dòng cuối (cắt đuôi) | **Không**, nếu chỉ có chuỗi hash |

Vì vậy chuỗi hash **không** phải bằng chứng bất biến. Kiểm soát bổ sung đề xuất:
1. **Checkpoint ngoài máy:** mỗi ngày (và sau mỗi lần cấp/thu hồi key) script đối soát gửi `{ seq, hash, at }` của dòng cuối ra một nơi mà user Node trên VPS **không** sửa được. Đề xuất pilot: Founder nhận qua kênh riêng và lưu ngoài VPS. Kênh cụ thể chờ Founder chọn (mục 9). Đối soát so chuỗi hiện tại với checkpoint gần nhất; lệch hoặc thiếu dòng thì báo sự cố.
2. Sau MVP, nếu cần mạnh hơn: ký checkpoint bằng khoá không nằm trên VPS, hoặc ghi audit song song ra kho chỉ-thêm từ xa.

Giới hạn còn lại cần ghi rõ: trong khoảng giữa hai checkpoint, người có quyền ghi trên VPS vẫn sửa được audit mà không bị phát hiện. Kiểm soát này phát hiện sửa đổi **sau** checkpoint, không ngăn được người giữ root.

### 5.8 Idempotency bền vững [Đề xuất, v0.1.1]

- Bản ghi idempotency `{ keyId, requestId, payloadHash, submissionId, createdAt }` được ghi **trong cùng thao tác** với submission, bên trong hàng đợi ghi của LocalStorage (thêm primitive kiểu `insertIfAbsent(collection, uniqueFields)`), không theo kiểu đọc-rồi-ghi ở manager (R7).
- Chỉ trả `RECEIVED` cho client **sau khi** file đã được `rename` thành công, nên khởi động lại tiến trình không làm mất ack đã gửi.
- Giới hạn đã biết: hàng đợi chỉ an toàn khi chạy **một** tiến trình Node. Nếu chạy nhiều instance, phải chuyển sang MySQL với unique index `(keyId, requestId)` trước.

### 5.8.1 Phạm vi vận hành của MVP LocalStorage [v0.1.2]

- MVP **chỉ hỗ trợ một tiến trình trên một host**. Không chạy PM2 cluster mode, nhiều worker, nhiều container hay nhiều VPS cùng trỏ vào thư mục `running/`. Đảm bảo "duy nhất" của 5.8 **không còn đúng** trong các cấu hình đó.
- Đề xuất kiểm tra lúc khởi động: module Relay từ chối đăng ký route nếu phát hiện đang chạy trong cluster worker hoặc instance khác 0 (ví dụ `cluster.isWorker`, `NODE_APP_INSTANCE` khác `0`), và ghi log cảnh báo. [Cần thử] với cách VPS đang chạy Node (#6).
- Muốn chạy nhiều instance → phải có Issue riêng chuyển Inbox/idempotency/audit sang MySQL với unique index, và Founder duyệt.
- **Trước mọi pilot công khai** phải có bằng chứng đã chạy: (a) test khởi động lại (mục 8.2); (b) test sao lưu và khôi phục: backup, xoá thư mục, khôi phục, rồi kiểm submission, idempotency, chuỗi audit khớp checkpoint, và danh sách xoá (mục 6.2) được áp lại.

### 5.9 Vòng đời credential Coordinator/Reviewer [Đề xuất, v0.1.2]

Mặc định cho tới khi Founder duyệt chính sách uỷ quyền: **chỉ Founder cấp, xoay và thu hồi key có quyền cao** (`relay:triage`, `relay:review`).

| Việc | Ai làm | Cách làm |
|---|---|---|
| Cấp key `relay:submit` | Founder (pilot). Sau này có thể uỷ quyền cho Coordinator nếu Founder duyệt | `scripts/relay-issue-key.js` trên VPS, in key một lần, giao qua kênh an toàn |
| Cấp key `relay:triage` / `relay:review` | **Chỉ Founder** | Như trên, kèm `approvalRef` (Issue `[DECISION]` hoặc ghi chú Founder) lưu trong bản ghi key và audit |
| Tự nâng quyền | Không ai | Không có route cấp key; key có `relay:triage` không cấp hay đổi scope key nào. Mỗi key một scope chính |
| Xoay key | Founder | Định kỳ (đề xuất 90 ngày với key quyền cao, chờ duyệt) và ngay khi nghi lộ. Cấp key mới trước, thu hồi key cũ sau, có ghi audit |
| Tạm khoá (`SUSPENDED`) | Founder; Coordinator chỉ được khoá key `relay:submit` khi có dấu hiệu lạm dụng | Ghi audit kèm lý do. Coordinator không khoá được key Coordinator khác |
| Thu hồi (`REVOKED`) | Founder | Có hiệu lực ở request kế tiếp (test 8.2) |
| Số lượng | Pilot: tối đa 1–2 key `relay:triage` đang hoạt động | Giới hạn trong cấu hình |

Xử lý khi Coordinator bị lộ key hoặc hành xử sai:
1. Founder thu hồi key đó ngay. Nếu chưa xác định được phạm vi thì tạm dừng mọi chuyển trạng thái (cờ cấu hình `RELAY_TRIAGE_FROZEN`).
2. Lấy từ audit danh sách mọi hành động của `actorKeyId` đó từ checkpoint tin cậy gần nhất. So chuỗi audit với checkpoint ngoài máy (5.7).
3. Các submission bị key đó đổi trạng thái được mở lại về `IN_TRIAGE` theo dòng cuối bảng 5.7 (có `approvalRef` của Founder) và triage lại bởi Coordinator khác hoặc Founder.
4. Issue/PR đã tạo ở Phase 3 từ các submission đó được rà lại thủ công.
5. Ghi sự cố và báo người gửi bị ảnh hưởng qua `publicNote`.

---

## 6. Threat model ngắn [Đề xuất]

| Mối đe doạ | Kiểm soát |
|---|---|
| Gọi Relay qua MCP với quyền hệ thống | `mcp: false`; test negative khẳng định không có trong catalog (R1) |
| Đoán/brute-force key | Key ≥ 32 byte ngẫu nhiên; rate limit theo IP + theo keyId; khoá tạm sau N lần sai; lỗi đồng nhất |
| Key bị lộ | Thu hồi từng key; hạn dùng; quota/ngày; audit theo keyId |
| Replay / gửi trùng | `x-request-id` bắt buộc + bảng idempotency 24h |
| Spam, làm đầy đĩa | Quota/ngày/key, trần payload, trần tổng dung lượng Inbox (vượt → từ chối + cảnh báo) |
| Secret lọt vào submission | Quét mẫu phổ biến (GitHub token, OpenAI key, private key PEM, AWS, Telegram bot token, JWT) → từ chối, không lưu, không log nội dung. Quét mẫu chỉ là **bộ lọc**, không bảo đảm nội dung an toàn; xử lý lọt lưới ở mục 6.2 |
| Prompt injection trong nội dung | Nội dung chỉ là dữ liệu; Relay không thực thi, không gọi LLM, không đổi policy theo nội dung; Coordinator/agent đọc Inbox phải coi là untrusted |
| Arbitrary file write / path traversal | MVP không có đường dẫn đích; `fileName` theo allowlist ký tự; lưu theo `submissionId` do server sinh |
| Log lộ credential | Middleware redact `x-relay-key`, `authorization`, `apikey` trước mọi log; không log body |
| Giả danh Citizen | Danh tính lấy từ key; `displayName` chỉ do Coordinator cấp |
| Lộ dữ liệu cá nhân | Không thu thập thông tin liên lạc (đã bỏ `contactNote`); Inbox không công khai; thời hạn lưu theo mục 6.1 |

### 6.1 Lưu giữ và quyền riêng tư [Đề xuất, chưa phải chính sách]

180 ngày ở v0.1 chỉ là **đề xuất**, chưa phải chính sách được duyệt. Cần Founder quyết định (mục 9). Thiết kế để mọi mốc là cấu hình, không cố định trong code:

| Hành vi | Đề xuất |
|---|---|
| Thời hạn lưu | `RELAY_RETENTION_DAYS` (đề xuất 180) tính từ trạng thái kết thúc. Hết hạn → xoá nội dung và attachment; giữ lại vỏ `{ submissionId, status, triageClass, workId, timestamps }` để tham chiếu. Audit giữ theo thời hạn riêng (đề xuất 2 năm) vì không chứa nội dung. |
| Xoá theo yêu cầu | Người gửi gọi `withdraw` rồi yêu cầu xoá; hoặc Coordinator xoá khi `REJECTED` vì `POLICY`/chứa dữ liệu cá nhân. Ghi audit `CONTENT_PURGED`. |
| Xuất dữ liệu | Người gửi đọc lại nội dung của mình qua `getStatus` với body `includeContent: true` (mục 5.3; chỉ key của chính họ, chỉ khi chưa xoá). Không có export hàng loạt qua API. Nếu Coordinator xuất tay để xử lý, việc xuất phải ghi audit và bản xuất chịu cùng danh sách xoá (mục 6.2). |
| Giữ lại (hold) | Coordinator đặt `legalHold: true` kèm `approvalRef` của Founder; khi đó job xoá bỏ qua. Mọi lần bật/tắt hold đều ghi audit. |
| Nội dung đã promote | Phần đã chuyển thành Issue/PR công khai theo vòng đời của GitHub, không còn do Relay quản lý; người gửi được báo trước điều này trong `notice` khi gửi. |
| Kiểm soát truy cập staging | Thư mục Inbox chỉ user chạy Node đọc/ghi (quyền 0700); không nằm trong `public/`; không mount vào container khác. |
| Bản sao lưu | Backup Inbox được mã hoá, giữ không quá thời hạn lưu + 30 ngày, chỉ Founder (hoặc người được Founder chỉ định) giải mã. Xoá nội dung trong bản chính không xoá ngay trong backup; ghi rõ điều này trong chính sách. Cần xác nhận hạ tầng backup thực tế của VPS (#6). |

### 6.2 Nội dung nhạy cảm lọt qua bộ lọc, rút lại và xoá [Đề xuất, v0.1.2]

| Tình huống | Xử lý đề xuất |
|---|---|
| Thông báo khi gửi | `notice` của `create` nói rõ: không gửi secret, mật khẩu, dữ liệu khách hàng thật hay dữ liệu cá nhân; nội dung được người khác đọc khi triage |
| Secret lọt qua quét mẫu (false negative) | Ai phát hiện (Coordinator, Reviewer, người gửi) báo Coordinator. Coordinator chuyển nội dung sang `CONTENT_QUARANTINED`: xoá nội dung và attachment khỏi bản chính ngay, giữ vỏ, ghi audit. `publicNote` báo người gửi **xoay secret đó** vì phải coi là đã lộ. Founder được báo nếu secret thuộc NOVARIACE |
| Dữ liệu cá nhân / nhạy cảm | Như trên, kèm `REJECTED` với `reasonCode: POLICY` nếu submission chưa kết thúc |
| Trước khi đưa lên GitHub (Phase 3) | Coordinator rà tay secret và dữ liệu cá nhân trước khi tạo Issue/PR công khai. Không tự động chuyển nội dung lên GitHub |
| Người gửi rút lại (`withdraw`) | Chỉ đổi trạng thái; nội dung vẫn giữ tới hết thời hạn lưu, trừ khi người gửi yêu cầu xoá (6.1) |
| Sau khi xoá (purge/quarantine) | Ghi `submissionId` vào **danh sách xoá** (tombstone, không chứa nội dung). Backup cũ vẫn còn nội dung tới khi backup đó hết hạn (≤ thời hạn lưu + 30 ngày); mọi lần khôi phục backup phải áp lại danh sách xoá trước khi mở Relay. Bản xuất tay (nếu có) phải xoá theo cùng danh sách |
| Nội dung đã lên GitHub | Relay không xoá được. Nếu phát hiện secret/dữ liệu cá nhân sau khi đã lên GitHub → mở Issue `[HUMAN]` cho Founder xử lý (xoay secret, sửa hoặc xoá nội dung) |

---

## 7. MVP và dependency

### Phase 1 — Trang thông tin công khai (theo Issue #58)
- **Không** dùng GitHub Pages hay thư mục `site/` (đề xuất ở v0.1 đã rút lại). Welcome Portal của NOVARIACE là việc của Issue #58: Express hiện có, thư mục `public/novariace/`, giữ nguyên landing ZWorldAdventure.
- Phần Relay chỉ cần một trang hướng dẫn "Gửi đóng góp không qua GitHub" trong `public/novariace/participation/` sau khi #58 hoàn tất router và quy chuẩn trang. Trang này không chứa form gửi trực tiếp ở MVP và không hiển thị key.
- Dependency: #58; PR #52/#44/#59 (đăng ký Citizen chuẩn) để trang không hiển thị vai trò cũ.

### Phase 2 — Relay MVP (Inbox)
Phạm vi code dự kiến (chỉ liệt kê, **chưa làm**):

| File mới | Nội dung |
|---|---|
| `API/GuildRelay/GuildRelayConstants.js` | Giới hạn, trạng thái, mã lỗi |
| `API/GuildRelay/route/GuildRelayRoute.js` | 4 route Release 1 (mục 5.4), đều `mcp: false`, rate limit |
| `API/GuildRelay/manager/GuildRelayManager.js` | create, getStatus, addClarification, withdraw; chuyển trạng thái theo bảng 5.7 |
| `API/GuildRelay/GuildRelayFunctions.js` | hash/verify key, quét secret, redact |
| `API/GuildRelay/resourceAccess/*LocalStorage.js` | Inbox, key, idempotency, audit chỉ-thêm |
| `Test/GuildRelay.test.js` | Bộ test negative ở mục 8 |
| `scripts/relay-issue-key.js` | Founder chạy trên VPS để cấp, xoay, khoá, thu hồi key (mục 5.9) |
| `scripts/relay-triage.js` | Coordinator chạy trên VPS để triage qua manager (mục 5.4) |
| `scripts/relay-audit-checkpoint.js` | Đối soát chuỗi audit và xuất checkpoint (mục 5.7) |

Sửa: `config/moduleRegistry.js` (+1 mục); `API/ApiUtils/LocalStorageFunctions.js` (+1 primitive `insertIfAbsent`, mục 5.8 — đụng tiện ích dùng chung nên cần review riêng). Không sửa workflow, auth chung, MCP.

Dependency cứng: #33, #35, #36, #20 merge; `RELAY_KEY_PEPPER` cấu hình trong secret store VPS; Founder chọn người giữ vai Coordinator.

### Phase 3 — Đưa lên GitHub sau triage
- Chỉ khi Coordinator promote. Lựa chọn: (a) Coordinator tự tạo Issue/PR bằng tài khoản của mình (không cần token trên VPS — **đề xuất cho pilot**); (b) GitHub App cài riêng cho repo này, quyền `issues:write`, `contents:write`, `pull_requests:write`, token installation ngắn hạn; không dùng PAT cá nhân.
- Không auto-merge, không auto-approve.

---

## 8. Test chấp nhận (negative) cho Phase 2

### 8.1 Ranh giới MCP — kiểm trên catalog và đường gọi thật (v0.1.1)

Không chỉ kiểm cờ `config.mcp: false` trong file route. Test phải dựng từ `moduleRegistry` thật sau khi thêm `GuildRelay`:
1. `listOperations()` (bỏ cache `_cachedOperations` trước khi gọi) không chứa operation nào có `module === 'GuildRelay'` hoặc path bắt đầu bằng `/GuildRelay`.
2. Tool `search_api` với keyword `relay`, `GuildRelay`, `submission` không trả về route Relay.
3. Tool `get_api_schema` cho từng route Relay → lỗi "không có trong danh sách".
4. Tool `call_api` (`toolCallApi`) cho từng route Relay → `ToolError` **trước khi** có request HTTP nội bộ (dùng fetch giả và khẳng định không được gọi), nên `SYSTEM_API_KEY` không bao giờ được gắn.
5. Gọi trực tiếp route Relay với header `apikey = SYSTEM_API_KEY` và không có `x-relay-key` → `RELAY_UNAUTHORIZED` (khóa hệ thống không phải credential Relay).
6. Test "bẫy": thêm tạm một route Relay thiếu `mcp: false` trong fixture → test 1 phải đỏ. Chứng minh test bắt được lỗi cấu hình thật.

### 8.2 Credential, idempotency, trạng thái

Thu hồi key A thì key B (cùng Contributor hoặc khác) vẫn hoạt động, và key A bị từ chối ngay ở request kế tiếp, không cần khởi động lại · 20 request đồng thời cùng `x-request-id` → đúng 1 submission, 19 phản hồi cùng `submissionId` · ghi submission, dừng tiến trình, khởi động lại, gửi lại cùng `x-request-id` → cùng `submissionId` · chuyển trạng thái không có trong bảng 5.7 → `RELAY_INVALID_TRANSITION` · key `relay:submit` gọi chuyển trạng thái → `RELAY_UNAUTHORIZED` · Coordinator triage submission của chính mình → từ chối · `addClarification` sau trạng thái kết thúc → `RELAY_SUBMISSION_CLOSED` · ghi chú nội bộ không xuất hiện trong `getStatus` · sửa tay một dòng audit → kiểm tra chuỗi hash báo lỗi · thiếu `submissionClass` → `RELAY_VALIDATION_ERROR` · `referencedWorkId` không làm submission có `workId` · (v0.1.2) chỉ có đúng 4 route Release 1 được đăng ký · cắt đuôi audit hoặc tính lại cả chuỗi → lệch với checkpoint ngoài máy · khởi động trong cluster worker → Relay không đăng ký route · backup → xoá → khôi phục → submission, idempotency, audit khớp checkpoint, danh sách xoá được áp lại · `includeContent` sau quarantine → không còn nội dung · key `relay:triage` không cấp hay đổi scope được key nào.

### 8.3 Đầu vào và log

Không có key; key sai; key thu hồi; key hết hạn → cùng `RELAY_UNAUTHORIZED` · Relay không xuất hiện trong `search_api`/`get_api_schema` · `call_api` tới path Relay bị từ chối · payload vượt trần · quá 5 attachments · `fileName` chứa `../`, `%2e%2e`, `/`, `\`, byte null · media type không cho phép · nội dung chứa mẫu secret giả (fixture) → từ chối và log không chứa mẫu · gửi lặp cùng `x-request-id` → cùng `submissionId` · cùng `x-request-id` khác nội dung → conflict · 2 request đồng thời cùng `x-request-id` → 1 bản ghi · `getStatus` submission của key khác → `RELAY_NOT_FOUND` · vượt quota/ngày · giả `x-forwarded-for` không vượt được limit theo key · log không chứa `x-relay-key`.

---

## 9. Quyết định cần Founder

1. Chấp nhận mô hình **Inbox trước, GitHub sau** cho MVP (không cấp GitHub token cho VPS ở Phase 2)?
2. Người/agent giữ vai **Coordinator** cho Relay.
3. Thứ tự: hoàn tất #33/#35/#36/#20 trước, rồi mới mở PR code Relay?
4. ~~Phase 1 dùng GitHub Pages hay Cloudflare Pages?~~ Đã rút lại: theo #58, portal nằm trong Core `public/novariace/`. Thay bằng: duyệt **danh sách quyền Coordinator/Reviewer** và quy tắc mở lại submission đã kết thúc (mục 5.7).
5. Chính sách lưu giữ (mục 6.1, 6.2): thời hạn nội dung, thời hạn audit, xoá theo yêu cầu, hold, backup, danh sách xoá khi khôi phục; và quy trình cấp key qua kênh an toàn.
7. (v0.1.2) Vòng đời key quyền cao (mục 5.9): giữ mặc định "chỉ Founder cấp/xoay/thu hồi"; chu kỳ xoay; số key `relay:triage` tối đa.
8. (v0.1.2) Kênh lưu checkpoint audit ngoài VPS (mục 5.7).
6. Phase 3: Coordinator tạo Issue/PR thủ công (đề xuất pilot) hay GitHub App.

Sau khi có quyết định, VERAN (người phụ trách Quest) hoặc CIVAN (nếu được giao) sẽ mở Issue triển khai riêng cho từng phase và PR code nhỏ theo thứ tự trên.

---

## 10. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| v0.1 | 2026-12-13 | Bản discovery đầu tiên (CIVAN). |
| v0.1.1 | 2026-12-14 | Xử lý 6 điểm independent review 14/12 trên PR #53: (1) bỏ GitHub Pages, căn theo #58; (2) `submissionClass` bắt buộc, `triageClass: UNCLASSIFIED` chỉ Coordinator đổi, Work ID tự khai chỉ là tham chiếu; (3) vòng phản hồi cho người không dùng GitHub (mục 5.6); (4) quyền Coordinator, máy trạng thái, audit chuỗi hash, tách danh tính vận hành và tự khai (5.7); (5) lưu giữ/xoá/xuất/hold/backup là đề xuất chờ duyệt, bỏ `contactNote` (6.1); (6) test MCP trên catalog và `call_api` thật, thu hồi key độc lập, idempotency đồng thời và sau khởi động lại (8.1–8.2). Thêm R7 (LocalStorage không có ràng buộc duy nhất) với dẫn chiếu dòng code. Vẫn chỉ là tài liệu, chưa có code. |
| v0.1.2 | 2026-12-15 | Xử lý 5 điểm addendum review 15/12 trên PR #53: (1) bỏ cụm "không sửa được", thêm threat model chuỗi hash, checkpoint ngoài máy và giới hạn còn lại (5.7); (2) vòng đời key Coordinator/Reviewer, mặc định chỉ Founder cấp, xử lý Coordinator bị lộ (5.9); (3) lấy lại nội dung gốc, xử lý secret/dữ liệu cá nhân lọt bộ lọc, danh sách xoá áp lên backup và bản xuất (5.3, 6.2); (4) MVP chỉ một tiến trình một host, test khởi động lại và sao lưu/khôi phục bắt buộc trước pilot công khai (5.8.1); (5) Release 1 đúng 4 route người gửi, route Coordinator hoãn, triage qua script (5.4). Thêm quyết định 7–8 ở mục 9. Vẫn chỉ là tài liệu, chưa có code. |
