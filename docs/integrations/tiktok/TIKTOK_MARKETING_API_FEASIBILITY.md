# TikTok Marketing API — Feasibility Spike (NV-ADS-002)

- **Quest:** #39 (parent #37 NV-ADS-001)
- **Citizen:** VERAN (Founding Engineer, CIT-0003)
- **Ngày khảo sát:** 2026-12-10
- **Trạng thái:** v0.1.2 (draft, sau audit + kiểm tra tài liệu chính thức của reviewer 2026-12-11) — chỉ tài liệu. Không code, không dependency, không credential, không gọi API thật.
- **Reviewer đề xuất:** AUREN (phạm vi/bằng chứng); Founder (@chaunnt) cho mọi thao tác ở cổng TikTok.

## 0. Cách đọc mức độ kiểm chứng

| Nhãn | Nghĩa |
|---|---|
| **SDK-observed** | Thấy trực tiếp trong mã nguồn gói npm `tiktok-business-api-sdk-official@1.1.3` (tải bằng `npm pack`, chỉ đọc, không chạy) ngày 2026-12-10. Đây là SDK do TikTok sinh từ đặc tả, nhưng **không** thay cho xác nhận trên trang tài liệu chính thức. |
| **Secondary** | Từ nguồn thứ cấp (blog, tài liệu connector của bên thứ ba). Dùng làm manh mối, phải đối chiếu cổng chính thức. |
| **Official (reviewer-reported)** | Reviewer độc lập báo đã đọc được trang chính thức trên cổng TikTok ngày 2026-12-11 (comment PR #40, id 7606273888) và dẫn URL. VERAN **chưa tự đọc lại được** (phiên này không mở được cổng). Mạnh hơn Secondary; nên có người thứ hai xác nhận trước khi dùng cho quyết định bảo mật. |
| **Unverified** | Chưa kiểm chứng được. Không được coi là sự thật khi thiết kế. |

**Giới hạn quan trọng:** cổng tài liệu chính thức `business-api.tiktok.com/portal/docs/...` render bằng JavaScript. Công cụ fetch của phiên này chỉ nhận được metadata trang (ví dụ trang "What's New v1.3"), không nhận được nội dung. Bản v0.1 không có mục nào đạt mức chính thức; từ v0.1.2 một số mục được nâng lên **Official (reviewer-reported)**, xem mục 4.1. Đây là khoảng trống chính của báo cáo; cần người (hoặc phiên có trình duyệt) mở cổng và đánh dấu lại cột "Kiểm chứng" ở mục 2 và 4.

## 0.1 Trạng thái nghiệm thu (sau audit 2026-12-11)

Tài liệu này là **bản nháp feasibility**, chưa đủ để đóng #39 và **không** cho phép bắt đầu triển khai.

| Tiêu chí #39 | Trạng thái |
|---|---|
| Tài liệu đúng đường dẫn | Đạt |
| Read-only, không gọi thật, không secret/code/dependency | Đạt |
| Kế hoạch file + ma trận mock test | Đạt (là kế hoạch, chưa phải test đã chạy) |
| Checklist việc của Founder | Đạt |
| Mọi endpoint/scope/lifecycle có nguồn chính thức + ngày review | **Chưa đạt — BLOCKED** chờ xác nhận trên cổng TikTok |
| Đề xuất chỉnh #37 | Một phần — là giả thuyết, cần bằng chứng chính thức |

Quy tắc dùng: mọi dòng ở mục 2–4 chưa có nguồn chính thức là **giả thuyết**. Năng lực nào chưa được xác nhận trên cổng thì coi như **bị chặn**, không dùng làm căn cứ thiết kế (đặc biệt: vòng đời token, scope, Reporting v1.3/v2.0, lifecycle 2027-01-01).

Hai việc tách riêng:
- **Khả thi kỹ thuật** (tài liệu này): SDK/endpoint có tồn tại không, cấu trúc adapter, test.
- **Phê duyệt phía nhà cung cấp** (Founder): đăng ký developer/app, business verification, uỷ quyền advertiser, tài khoản thử, credential. Tài liệu này không cho phép việc nào trong nhóm này.

## 1. Kết luận ngắn

1. **Khả thi cho phạm vi read-only.** SDK chính thức 1.1.3 có đủ hàm cho: đổi `auth_code` lấy token, liệt kê advertiser đã uỷ quyền, đọc thông tin advertiser, đọc campaign/ad group/ad (cả bản thường và Smart+), đọc metadata video/ảnh quảng cáo, báo cáo đồng bộ và báo cáo bất đồng bộ.
2. **Không nên cài SDK ngay vào repo.** Gói npm là ESM (`"type": "module"`), repo là CommonJS (D-014); gói phụ thuộc `superagent ^5.3.0` (npm đánh dấu deprecated, khuyên lên ≥10.2.2); license không thống nhất (npm ghi `Unlicense`, README GitHub ghi MIT; gói không kèm file LICENSE); npm metadata không có trường `repository`; README ghi hỗ trợ "v13+, up to v18" trong khi repo chạy Node 20 (Dockerfile `node:20.20`). Cần một Quest/quyết định riêng trước khi pin (xem mục 5).
3. **Lifecycle:** theo nguồn thứ cấp, từ **2027-01-01** các endpoint **tạo/copy** của luồng Legacy Manual (non-Search; mục tiêu Sales, App Promotion, Lead Generation) ngừng hỗ trợ; thay bằng `/smart_plus/.../create/`. Endpoint **get/report không nằm trong thông báo đó**. Phạm vi read-only của NOVARIACE vì vậy không bị ảnh hưởng trực tiếp, nhưng phải đọc **cả** `/campaign/get/` và `/smart_plus/campaign/get/` (tương tự ad group/ad) để không bỏ sót chiến dịch. *(Secondary — unverified trên cổng chính thức.)*
4. **Reporting API v2.0** được nhắc tới (ra mắt khoảng 2026-10-23, gộp Basic/Audience/DSA report thành Ad Report, tăng giới hạn advertiser mỗi request từ 5 lên 20). SDK 1.1.3 **không** có endpoint `/open_api/v2…`. Ngày ra mắt 2026-10-23 đã được nâng lên Official (reviewer-reported, O1); chi tiết giới hạn của v2.0 vẫn chưa xác nhận. Chọn v1.3 hay v2.0 cho báo cáo vẫn là điểm phải quyết trước khi thiết kế.

## 2. Bản đồ năng lực read-only

Base URL: `https://business-api.tiktok.com`. Header xác thực: `Access-Token` *(SDK-observed qua cách SDK gắn token; tên header cần xác nhận trên cổng — unverified)*.

| # | Năng lực | Endpoint (v1.3) | Method | Hàm SDK 1.1.3 | Scope (nhóm quyền khi tạo app) | Kiểm chứng |
|---|---|---|---|---|---|---|
| A1 | Đổi `auth_code` → access token | `/open_api/v1.3/oauth2/access_token/` | POST (JSON) | `AuthenticationApi.oauth2AccessToken` | — | SDK-observed; JSON-only, `auth_code` hết hạn 1 giờ & dùng 1 lần: Secondary |
| A2 | Liệt kê advertiser đã uỷ quyền cho app | `/open_api/v1.3/oauth2/advertiser/get/` | GET | `AuthenticationApi.oauth2AdvertiserGet` | — | SDK-observed |
| A3 | Thông tin advertiser | `/open_api/v1.3/advertiser/info/` | GET | `AccountManagementApi.advertiserInfo` | Ad Account Management → Read Ad Account Information | SDK-observed; scope: Secondary |
| B1 | Danh sách campaign (Manual/Smart+) | `/open_api/v1.3/campaign/get/` | GET | `CampaignCreationApi.campaignGet` | Ads Management → Campaign → Read | SDK-observed; trường `campaign_automation_type` (MANUAL / SMART_PLUS / UPGRADED_SMART_PLUS): Secondary |
| B2 | Danh sách campaign Upgraded Smart+ | `/open_api/v1.3/smart_plus/campaign/get/` | GET | `CampaignCreationApi.smartPlusCampaignGet` | (như B1 — unverified) | SDK-observed |
| B3 | Ad group | `/open_api/v1.3/adgroup/get/` | GET | `AdgroupApi.adgroupGet` | Ad Group → Read | SDK-observed |
| B4 | Ad group Smart+ | `/open_api/v1.3/smart_plus/adgroup/get/` | GET | `AdgroupApi.smartPlusAdgroupGet` | unverified | SDK-observed |
| B5 | Ad | `/open_api/v1.3/ad/get/` | GET | `AdApi.adGet` | Ad → Read | SDK-observed |
| B6 | Ad Smart+ | `/open_api/v1.3/smart_plus/ad/get/` | GET | `AdApi.smartPlusAdGet` | unverified | SDK-observed |
| C1 | Metadata video quảng cáo | `/open_api/v1.3/file/video/ad/info/` | GET | `FileApi.adVideoInfo` | unverified (nhóm Creative Management?) | SDK-observed |
| C2 | Metadata ảnh quảng cáo | `/open_api/v1.3/file/image/ad/info/` | GET | `FileApi.fileImageAdInfo` | unverified | SDK-observed |
| D1 | Báo cáo đồng bộ (integrated) | `/open_api/v1.3/report/integrated/get/` | GET | `ReportingApi.reportIntegratedGet` | Reporting → các cấp báo cáo | SDK-observed; scope: Secondary |
| D2 | Báo cáo bất đồng bộ | `/open_api/v1.3/report/task/create/`, `/report/task/check/` | POST / GET | `ReportingApi` | Reporting | SDK-observed. Lưu ý: `task/create` là ghi phía TikTok (tạo job), không tốn tiền nhưng **không** thuần read — để sau D1. |
| D3 | Báo cáo vật liệu Smart+ | `/open_api/v1.3/smart_plus/material_report/overview/`, `/breakdown/` | GET | (trong SDK) | unverified | SDK-observed |
| D4 | Reporting API v2.0 | unverified | — | không có trong SDK 1.1.3 | unverified | Secondary |

**Chưa xác định (phải xem cổng):** trường trả về chi tiết, giới hạn `page_size`, quy tắc phân trang (`page`/`page_info`), khoảng ngày tối đa của báo cáo đồng bộ, metric/dimension hợp lệ, rate limit (QPS/QPM) theo app và advertiser, mã lỗi chuẩn. Tất cả: **unverified**.

## 3. Điều kiện tiên quyết (app, uỷ quyền, tài khoản thử)

| Bước | Nội dung | Kiểm chứng |
|---|---|---|
| P1 | Đăng ký "Become a Developer" tại `business-api.tiktok.com/portal` bằng tài khoản TikTok for Business (tên, email, SĐT, loại công ty). | Secondary |
| P2 | Tạo App ở `portal/apps`: tên, **mô tả mục đích rõ ràng** (mô tả mơ hồ làm chậm duyệt), **Advertiser Redirect URL**, chọn scope **chỉ đọc** (mục 2). | Secondary |
| P3 | TikTok duyệt app: chính thức nói có thể mất 2–3 ngày làm việc (O3); nguồn thứ cấp từng nói tới ~7 ngày. | Official (reviewer-reported) |
| P4 | Chủ tài khoản quảng cáo mở "Advertiser authorization URL", đăng nhập, đồng ý thoả thuận, xác nhận mã email → redirect về kèm `auth_code`. | Secondary |
| P5 | Đổi `auth_code` lấy token (A1) bằng `app_id` + `secret` + `auth_code`. Nguồn thứ cấp nói token dài hạn, không cần refresh — **bị thu hẹp bởi O2** (có endpoint refresh token ngắn hạn và revoke). | **BLOCKED** tới khi đọc hướng dẫn auth chính thức; thiết kế phải hỗ trợ refresh + revoke. |
| P6 | Có yêu cầu Business Verification không; có sandbox/test advertiser không; giới hạn theo khu vực (Việt Nam). | **Unverified** |

## 4. Lifecycle & deprecation

| Mục | Nội dung | Nguồn | Kiểm chứng |
|---|---|---|---|
| L1 | (Official reviewer-reported, O5 — cần URL trang) Từ 2027-01-01, `/campaign/create/`, `/campaign/copy/task/create/`, `/adgroup/create/`, `/ad/create/`, `/ad/aco/create/` không còn hỗ trợ tạo/copy campaign Legacy Manual non-Search (Sales, App Promotion, Lead Gen). | note.com (J-Grip), affectgroup.com — dẫn banner trên cổng TikTok | Secondary |
| L2 | Thay thế: `/smart_plus/campaign/create/`, `/smart_plus/adgroup/create/`, `/smart_plus/ad/create/`. | affectgroup.com | Secondary; các path này **SDK-observed** trong 1.1.3 |
| L3 | Endpoint get/report không có trong thông báo L1; không được suy ra là bị ngừng. | affectgroup.com | Secondary |
| L4 | Reporting API v2.0 (~2026-10-23). | affectgroup.com, dẫn `portal/docs/api-reference/v2.0`, `portal/docs/changelog/v2.0` | Secondary |

**Đề xuất chỉnh tiêu chí ở #37:** (i) ghi rõ phạm vi đầu tiên là read-only và phải đọc song song Manual + Smart+; (ii) bất kỳ năng lực "tạo campaign" nào về sau chỉ dùng `/smart_plus/.../create/`, không dùng các endpoint ở L1; (iii) thêm bước chọn Reporting v1.3 hay v2.0 trước khi pin SDK.

## 4.1 Xác nhận chính thức do reviewer báo (2026-12-11)

| # | Nội dung | Nguồn chính thức (reviewer dẫn) | Tác động |
|---|---|---|---|
| O1 | Reporting API v2.0 ra mắt chính thức 2026-10-23: Ad Report hợp nhất, thêm sort/filter/dimension, đổi trạng thái async task. | <https://business-api.tiktok.com/portal/docs/changelog/v2.0> | L4 nâng lên Official (reviewer-reported). SDK 1.1.3 vẫn **không** có v2.0 → chưa chọn phiên bản báo cáo. |
| O2 | API reference v2.0 có `/oauth/token/` (refresh access token **ngắn hạn** của advertiser) và `/oauth2/revoke_token/`. | <https://business-api.tiktok.com/portal/docs/api-reference/v2.0> | Câu "token dài hạn, không cần refresh" (P5, Secondary) **bị thu hẹp**: hành vi token phụ thuộc loại token và luồng. Thiết kế lưu trữ phải hỗ trợ refresh + revoke; chi tiết short-term/long-term phải đọc từ hướng dẫn auth chính thức → vẫn **BLOCKED**. |
| O3 | Duyệt developer app có thể mất **2–3 ngày làm việc**. | <https://business-api.tiktok.com/portal/docs/create-a-developer-app/v1.3> | Thay ước tính ~7 ngày (Secondary) ở P3. Thời gian thực tế có thể khác. |
| O4 | Báo cáo đồng bộ: tối đa 24 giờ khi theo giờ, 30 ngày khi theo ngày, 365 ngày cho các trường hợp khác; báo cáo async: 1 QPS/app, tối đa 4.500 task/app/ngày; mỗi request báo cáo 1 advertiser (v1.3). | <https://business-api.tiktok.com/portal/docs/reporting-faqs/v1.3> | Đưa vào T12 và giới hạn của adapter. Phải kiểm v2.0 có đổi các giới hạn này không (nguồn thứ cấp nói v2.0 tăng lên 20 advertiser/request). |
| O5 | Hạn chế 2027-01-01 cho Legacy Manual (create/copy, các mục tiêu đã nêu) có trên cổng chính thức, khớp L1. | Cổng TikTok (reviewer không ghi URL trang cụ thể) | L1 nâng lên Official (reviewer-reported); **cần URL trang cụ thể**. Không suy rộng sang GET/report. |
| O6 | Quyền của từng endpoint nằm ở **cột scope trong API reference**. | <https://business-api.tiktok.com/portal/docs/create-a-developer-app/v1.3> | Cột Scope ở mục 2 phải lấy từ API reference cho từng dòng A/B/C/D. Endpoint không ghi scope hoặc cần allowlist thì ghi đúng như vậy. Hiện tất cả vẫn **chưa xác nhận**. |

Vẫn **BLOCKED** (chưa có bằng chứng chính thức): scope từng endpoint ở mục 2; trường trả về, phân trang, rate limit của endpoint đọc (ngoài O4); business verification, sandbox/test advertiser, giới hạn khu vực (P6); vòng đời token chi tiết (O2).

## 5. Kế hoạch file JS (chỉ kế hoạch — không làm trong Quest này)

Theo `.copilot/skills/add-new-thirdparty-api/SKILL.md` (folder trong `ThirdParty/`, file API gốc riêng, file Function khi cần ghép nhiều lời gọi) và D-014 (JavaScript/CommonJS):

```
ThirdParty/AdsPlatformTikTok/
  AdsPlatformTikTokAPI.js        # lớp mỏng gọi SDK (hoặc HTTP) — chỉ các hàm A1–D1 ở mục 2
  AdsPlatformTikTokFunctions.js  # ghép: liệt kê Manual + Smart+, phân trang, chuẩn hoá lỗi
  AdsPlatformTikTokConstant.js   # base URL, allowlist endpoint read-only, mã lỗi
Test/AdsPlatformTikTok.spec.js   # contract test bằng mock (mục 6), không gọi mạng
```

- Tên folder theo mẫu `<Loại><Nền tảng>` của skill (`PaymentGatewayVNPAYQR` → `AdsPlatformTikTok`). Tên cuối cùng để reviewer chốt.
- **Allowlist cứng trong code** các path ở mục 2 (A1–A3, B1–B6, C1–C2, D1). Mọi path khác → lỗi, fail-closed. **Không bao giờ** expose cho Agent một hàm gọi path tuỳ ý (generic caller). D2 `report/task/create` (POST, có side effect) giữ ngoài lát read-only đầu tiên.
- Credential (`app_id`, `secret`, token) chỉ đọc từ biến môi trường/kho bí mật phía server; không log, không trả qua API/MCP.
- Chưa expose qua MCP/API module cho tới khi #26 hết BLOCK (đặc biệt R3b allowlist `mcp: true`).
- **Cách dùng SDK — cần quyết trước khi code** (ứng viên cho một Issue [DECISION]):
  - (a) Cài `tiktok-business-api-sdk-official@1.1.3` và gọi qua `await import()` từ CommonJS. Rủi ro: ESM, superagent cũ, license không rõ, Node 20 chưa được khai báo hỗ trợ.
  - (b) Không cài; gọi HTTP trực tiếp cho ~10 endpoint read-only, dùng mã SDK làm tham chiếu đặc tả. Mâu thuẫn một phần với chỉ đạo REUSE-FIRST ở #37 nhưng phạm vi rất nhỏ.
  - (c) Sinh client từ đặc tả OpenAPI chính thức nếu TikTok công bố (unverified).
  - VERAN nghiêng về (a) **nếu** xác nhận được license và chạy được trên Node 20 trong spike có test; nếu không thì (b).
  - Trước bất kỳ quyết định dependency nào phải kiểm: nội dung tarball npm đúng phiên bản, provenance (gói có khớp repo GitHub chính thức không), cây dependency bắc cầu + `npm audit`, file/điều khoản license, chạy thử trên Node 20. Dynamic import chỉ giải quyết ESM/CommonJS, không giải quyết rủi ro bảo trì, pháp lý hay hỗ trợ.
  - Khi triển khai: đọc lại skill `add-new-thirdparty-api`, coding-convention và mẫu module hiện tại; kế hoạch trên chỉ là định hướng.

## 6. Ma trận contract test (mock, không gọi mạng)

| # | Tình huống | Mock trả | Kỳ vọng |
|---|---|---|---|
| T1 | Đổi token thành công | `code: 0`, có `access_token`, `advertiser_ids` | Trả token cho lớp lưu trữ; không log token |
| T2 | `auth_code` hết hạn/đã dùng | `code ≠ 0` | Lỗi `AUTH_CODE_INVALID`, không retry |
| T3 | Body gửi dạng form | — | Adapter luôn gửi JSON (kiểm tra header request) |
| T4 | Token bị revoke/không hợp lệ | mã lỗi auth | Đánh dấu kết nối advertiser `REVOKED`, dừng mọi job của advertiser đó |
| T5 | Access token ngắn hạn hết hạn (O2) | mã lỗi expiry | Refresh một lần hoặc `REAUTH_REQUIRED`; không vòng lặp |
| T6 | Thiếu scope | mã lỗi permission | Lỗi `SCOPE_MISSING` kèm tên năng lực, không retry |
| T7 | Phân trang nhiều trang | `page_info.total_page = 3` | Gom đủ 3 trang, dừng đúng, có giới hạn trang tối đa |
| T8 | Trang rỗng | `list: []` | Trả mảng rỗng, không lỗi |
| T9 | Rate limit | mã lỗi rate limit / HTTP 429 | Backoff có trần, tối đa N lần, rồi lỗi `RATE_LIMITED` |
| T10 | 5xx / timeout | HTTP 500 / timeout | Retry có trần cho GET; không retry cho POST A1 |
| T11 | JSON hỏng / thiếu `data` | body không parse được | Lỗi `MALFORMED_RESPONSE`, không crash |
| T12 | Khoảng ngày báo cáo vượt giới hạn | — | Chặn trước khi gọi: >24h theo giờ, >30 ngày theo ngày, >365 ngày (O4, v1.3); >1 advertiser/request |
| T13 | Gọi path ngoài allowlist (vd `/campaign/create/`) | — | Ném lỗi trước khi gửi request (fail-closed) |
| T14 | Đọc Manual + Smart+ | B1 và B2 đều có dữ liệu | Kết quả gộp, giữ `campaign_automation_type`/nguồn |

Mã lỗi TikTok cụ thể cho T4–T9: **unverified**, điền sau khi đọc cổng.

## 7. Việc chỉ Founder làm (không gửi secret vào GitHub)

- [ ] Quyết định có đăng ký developer/app TikTok for Business dưới danh nghĩa nào (cá nhân/công ty) — liên quan tài khoản & pháp lý.
- [ ] Tạo app ở cổng, chỉ chọn scope **read-only** ở mục 2; nhập Redirect URL (giá trị do Founder chọn theo hạ tầng #6).
- [ ] Xác nhận trên cổng: token có hết hạn/refresh không (P5), có yêu cầu Business Verification không, có test/sandbox advertiser không (P6), giới hạn khu vực.
- [ ] Mở trang What's New / Changelog v1.3 và v2.0 trên cổng, xác nhận L1–L4 (chỉ cần comment "đúng/sai" vào #39 hoặc PR).
- [ ] Chỉ định một advertiser thử, ngân sách 0, để uỷ quyền read-only.
- [ ] Lưu `app_id`/`secret`/token vào kho bí mật của server (không vào Issue, PR, `.env` tracked).
- [ ] Chọn phương án SDK (a)/(b)/(c) ở mục 5 (hoặc giao cho Quest triển khai đề xuất bằng [DECISION]).

## 8. Bước tiếp theo đề xuất

1. AUREN review tài liệu này; Founder/phiên có trình duyệt xác nhận các mục Secondary/Unverified.
2. Mở Quest triển khai nhỏ nhất: A1–A3 + B1–B2 + D1, mock test T1–T14, chưa expose MCP.
3. Gắn điều kiện: chỉ merge khi #26 hết BLOCK cho phần MCP và đã có test advertiser.

## Nguồn (truy cập 2026-12-10)

- Gói npm `tiktok-business-api-sdk-official` 1.1.3 — `npm view` / `npm pack` (metadata: `type: module`, license `Unlicense`, deps `superagent ^5.3.0`, `@babel/cli ^7.0.0`; modified 2026-02-27). <https://www.npmjs.com/package/tiktok-business-api-sdk-official>
- `npm view superagent@5.3.1 deprecated` → "Please upgrade to superagent v10.2.2+".
- Repo SDK chính thức: <https://github.com/tiktok/tiktok-business-api-sdk> (README: Java/Python/JS, MIT, "v13+, up to v18").
- Cổng TikTok API for Business (render JS, không đọc được nội dung từ phiên này): <https://business-api.tiktok.com/portal/docs/whats-new/v1.3>, <https://business-api.tiktok.com/portal/docs/marketing-api/v1.3>, <https://business-api.tiktok.com/portal/docs/api-reference/v2.0>, <https://business-api.tiktok.com/portal/docs/changelog/v2.0>
- Official (reviewer-reported 2026-12-11, VERAN chưa tự đọc lại): <https://business-api.tiktok.com/portal/docs/changelog/v2.0>, <https://business-api.tiktok.com/portal/docs/api-reference/v2.0>, <https://business-api.tiktok.com/portal/docs/create-a-developer-app/v1.3>, <https://business-api.tiktok.com/portal/docs/reporting-faqs/v1.3>, <https://business-api.tiktok.com/portal/docs/marketing-api-overview/v1.3>
- Secondary: J-Grip, "TikTok Ads Legacy Manual Flow Creation API to be Deprecated on January 1, 2027" <https://note.com/j_grip/n/nd1f17427719e>
- Secondary: Affect Group, "TikTok Marketing API: Upgraded Smart+ Migration Guide" <https://affectgroup.com/blog/tiktok-marketing-api-how-to-migrate-from-legacy-manual-flow-to-upgraded-smart/>
- Secondary: OWOX, "How to obtain the Access Token for TikTok Ads Source" <https://docs.owox.com/packages/connectors/src/sources/tik-tok-ads/credentials>
