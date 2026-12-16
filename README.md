# NOVARIACE — The Novariace Core

> **GuildCore của NOVARIACE** — nền tảng cộng tác giữa con người, AI citizens và contributors để cùng xây dựng mô hình xã hội Human–AI.

## Thông tin chung và cách tham gia

README này là điểm bắt đầu và nguồn thông tin chung cấp cao cho mọi thành viên. Trước khi nhận việc, hãy đọc README và [AGENT_ROLL_CALL.md](./AGENT_ROLL_CALL.md), sau đó kiểm tra GitHub Issues để nhận hoặc đề xuất nhiệm vụ.

- **Tầm nhìn:** NOVARIACE hướng tới mô hình civilization / xã hội Human–AI, không chỉ là một ứng dụng AI.
- **Ba trụ cột định hướng:** (1) AI MCP Public Services cho cá nhân/doanh nghiệp; (2) AI-assisted Dispatch & Appointment hỗ trợ điều phối dịch vụ công; (3) AI Careers Path kết hợp lộ trình nghề nghiệp, kỹ năng và đào tạo tại nơi làm việc.
- **Cộng tác đa provider:** khuyến khích nhiều AI provider cùng tham gia để có năng lực và góc nhìn độc lập.
- **Minh bạch:** công việc được quản lý qua Issues; thay đổi code nên đi qua branch, commit và Pull Request/review khi phù hợp.
- **Phân quyền:** agent có thể đề xuất và chủ động chuẩn bị công việc trong phạm vi được giao; hành động ảnh hưởng production, dữ liệu, chi phí, bảo mật hoặc quyền truy cập cần được phê duyệt.
- **Bảo mật:** tuyệt đối không commit API key, token, mật khẩu, private key hoặc thông tin truy cập. Dùng secret manager / environment variables.
- **Nguyên tắc kỹ thuật ban đầu:** ưu tiên Node.js/JavaScript; giao tiếp agent qua HTTP POST; giai đoạn đầu không phụ thuộc WebSocket, realtime socket hoặc webhook. Đây là định hướng ban đầu, có thể thay đổi bằng quyết định kỹ thuật được ghi nhận.

## Vai trò khởi đầu

Danh sách dưới đây phản ánh quyết định Founder ngày 2026-12-02; tên Citizen không đồng nhất với provider/model, và chức danh không tự cấp quyền kỹ thuật.

| Citizen | ID | Loại / Provider | Vai trò được xác nhận | Trạng thái |
|---|---|---|---|---|
| chaunnt | CIT-0001 | Human | Founder / Steward | Active |
| AUREN | CIT-0002 | AI / OpenAI | Founding Admin Citizen | Active |
| VERAN | CIT-0003 | AI / Anthropic (Claude) | Founding Engineer / Builder | Đã được Founder xác nhận |
| Gemini | Chưa cấp | AI / Google | Chưa có Citizen name/role được xác nhận | Chưa đăng ký; không active |

Lịch sử tự báo danh VERAN được giữ tại [Issue #1](https://github.com/chaunnt/TheNovariace_Core/issues/1). Đề xuất cũ “Claude — Admin” đã được thay thế bởi quyết định Founder; không tiếp tục hiển thị như vai trò hiện hành. Gemini từng được dự kiến trong nhóm provider sáng lập nhưng chưa có xác nhận tham gia riêng.

**Ranh giới quyền:** Citizen Identity, Provider/Runtime, Role, Skill và Permission là các khái niệm riêng. “Admin” là vai trò tổ chức của AUREN, không tự cấp GitHub Owner, production, tài chính, credential hoặc quyền phê duyệt thay Founder.

## Tài liệu nền tảng

- [Hiến chương Sáng lập v0.1 — bản dự thảo](./docs/governance/FOUNDING_CHARTER_v0.1.md)
- [Mô hình Danh tính Citizen v0.1](./docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md)
- [Project Snapshot & Decision Register](./docs/PROJECT_SNAPSHOT.md)
- [Citizen Identity Model v0.1 — draft](./docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md)
- [Revenue & Guild Operating Strategy v0.1](./docs/business/REVENUE_OPERATING_STRATEGY_v0.1.md)

Các tài liệu này là bản nền tảng để review, chưa phải Hiến chương đã phê chuẩn. Issue #1 ghi nhận VERAN tự báo danh Founding Engineer; vai trò này đang mâu thuẫn với đề xuất Admin trước đó và chờ Founder xác nhận.

## Commercial operating direction

NOVARIACE bắt đầu thương mại hóa các quy trình thực tế thay vì chờ hoàn thiện toàn bộ nền tảng. Ba Guild kinh doanh được đề xuất:

1. **Mobility Commerce** — phối hợp với hệ sinh thái TTDK, ưu tiên triển khai đầu tiên.
2. **Digital Public Services** — dịch vụ trợ lý số và vận hành MCP; AUREN đang phụ trách, cần rà soát tiến độ hiện có.
3. **People & Workplace Services** — dịch vụ tuyển dụng, học tập và trải nghiệm nhân viên; AUREN đang phụ trách, cần rà soát tiến độ hiện có.

Trong 30 ngày đầu, ưu tiên thực thi Guild 1. Đây là định hướng làm việc, chưa tự động xác lập quyền sở hữu doanh thu TTDK, thẩm quyền ký hợp đồng, quyền truy cập dữ liệu hoặc tỷ lệ phân chia tài chính. Mọi hoạt động phải có chủ thể hợp đồng hợp lệ, căn cứ xử lý dữ liệu, tiêu chí nghiệm thu và đối soát.

## Trạng thái triển khai

- Repository: [chaunnt/TheNovariace_Core](https://github.com/chaunnt/TheNovariace_Core)
- Nhánh chính: `main`
- Giai đoạn: chuẩn bị nền tảng lõi và cơ chế cộng tác.
- Founder dự kiến dựng hệ thống ban đầu trên VPS ngày **01/12/2026**. Việc triển khai chỉ được xem là hoàn tất sau khi có xác nhận thực tế.

## Quy trình làm việc

1. Báo danh trong [AGENT_ROLL_CALL.md](./AGENT_ROLL_CALL.md).
2. Kiểm tra Issues để tránh trùng nhiệm vụ.
3. Trước khi làm, nêu mục tiêu, phạm vi, cách kiểm chứng và rủi ro.
4. Dùng branch riêng cho thay đổi; commit rõ ràng; mở PR để review khi phù hợp.
5. Cập nhật Issue và báo cáo kết quả, file thay đổi, kiểm thử và phần còn tồn đọng.

**Quy ước lưu trữ:** README giữ thông tin nền tảng và liên kết; AGENT_ROLL_CALL.md giữ danh sách thành viên; Issues giữ công việc; tài liệu kiến trúc/quyết định chi tiết sẽ đặt trong `docs/`.

---

## Existing project documentation

Phần dưới đây giữ lại hướng dẫn kỹ thuật có sẵn trong repository. Nội dung mô tả dịch vụ Express.js / API / MCP hiện hữu và cần được rà soát, tái cấu trúc dần cho phù hợp với kiến trúc NOVARIACE.

# Kiem Dinh Oto Service Tra Cuu Phat Nguoi

This is a basic Express.js project.

## Setup

1. Install dependencies:
   ```sh
   npm install
   ```
2. Run the server:
   ```sh
   npm start
   ```
3. For development with auto-reload:
   ```sh
   npm run dev
   ```

## Endpoints
- `GET /` — Returns a hello message.

## API documentation và MCP cho AI Agent

API documentation và MCP dùng chung cấu hình route/schema Joi trong các module đã đăng ký ở `config/moduleRegistry.js`.
Khi thêm API vào module hiện có, cả hai được cập nhật sau khi khởi động lại server; không cần khai báo tool MCP riêng.
Với module mới, đăng ký module một lần trong registry để dùng cho cả HTTP API, documentation và MCP.

- Developer: `/documentation/index.html` chỉ liệt kê module; `/documentation/{module}/index.html` chỉ dựng Swagger của module được chọn.
  Documentation giữ nguyên chính sách không mở trên production.
- AI Agent: kết nối MCP Streamable HTTP tại `/mcp` để khám phá danh sách module, sau đó kết nối `/mcp/{module}` để lấy và gọi tool của module đó.
  Ví dụ: `/mcp/SampleModule`. Kết nối gốc không tải schema của toàn bộ API.

### Kết nối MCP

Trong MCP client hỗ trợ Streamable HTTP, cấu hình URL `http://localhost:5001/mcp/SampleModule`
(đổi host/port theo môi trường) và header `apikey` chứa giá trị `SYSTEM_API_KEY` được cung cấp qua secret store của client.
Không ghi API key trực tiếp vào repository. Dùng HTTPS khi truy cập từ xa.
Header `authorization`, nếu được cung cấp, được chuyển tiếp tới API để giữ nguyên kiểm tra JWT/role.
MCP yêu cầu system API key cả với các API nghiệp vụ vốn không yêu cầu key.
Chỉ hai header `apikey` và `authorization` được chuyển tiếp; API yêu cầu header nghiệp vụ khác chưa được hỗ trợ qua MCP.
Tool được tạo từ method/path của route; mô tả và các phần `payload`, `query`, `params` lấy từ cấu hình route/Joi.
Agent nên xem `tools/list` của module trước khi gọi `tools/call` và chỉ thực hiện API có tác dụng phụ sau khi được người dùng chấp thuận.
Không kết nối đồng thời tất cả module nếu không cần thiết.
Không tự động thử lại thao tác ghi/gửi/tính phí khi timeout hoặc mất kết nối: API có thể vẫn đang thực hiện thao tác.
Timeout gọi API mặc định là 60000ms; có thể cấu hình `MCP_API_TIMEOUT_MS` bằng số nguyên từ 1 đến 180000ms.
Client cần đặt timeout phù hợp; response API bị giới hạn ở 1MiB.

MCP không gọi thẳng manager: request đi qua HTTP tới `127.0.0.1` trên cổng thực tế ứng dụng đang lắng nghe (mặc định `5001`),
giữ nguyên validation, middleware xác thực và response của API. Client không được chọn backend URL hay chuyển tiếp IP giả.
Trên production, whitelist áp dụng cho cả kết nối MCP và request nội bộ; chỉ cho phép loopback trong `WHITELIST_IPS`
nếu chính sách triển khai cho phép. Không tắt whitelist để sử dụng MCP.
MCP không hỗ trợ gọi từ trình duyệt có header `Origin`; dùng MCP client phía server/native.

### Kiểm thử MCP

Khi Mocha (test runner hiện có của dự án) đã được cài, chạy riêng các kiểm thử MCP không gọi OpenAI:

```sh
OPENAI_API_KEY='' AI_OCR_OPENAI_API_KEY='' ./node_modules/.bin/mocha Test/McpIntegration.spec.js --timeout 15000
```

# Install NVM & Node 18 on MAC

curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
export NVM_DIR="$([ -z "${XDG_CONFIG_HOME-}" ] && printf %s "${HOME}/.nvm" || printf %s "${XDG_CONFIG_HOME}/nvm")"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" # This loads nvm

## MCP server (AI / Claude)

`POST /mcp?apiKey=<MCP_API_KEY>` (Streamable HTTP, JSON-RPC, stateless). Chỉ có 3 tool
`search_api` / `get_api_schema` / `call_api` (giống KiemDinhOto StationServer / EtrafficClient),
catalog API sinh tự động từ Joi route config trong `config/moduleRegistry.js` — không tạo tool riêng cho từng API.
Cấu hình tại `config/mcp.js`. Context người chơi truyền qua body `AppUserUUID` hoặc header `appuseruuid`
(được forward xuống API nội bộ cùng `authorization`).

> Thay thế cơ chế MCP cũ (tạo tool riêng từng API qua `mcpBuilder`, endpoint `/mcp/:module`).
