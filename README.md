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
