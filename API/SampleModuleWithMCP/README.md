# SampleModuleWithMCP

Module tham khảo dựa trên cách tổ chức DVCBaoHiemXaHoi, **không tích hợp ThirdParty, không gọi API đối tác**.
Ví dụ gồm tạo, đọc danh sách và đọc chi tiết bản ghi. Dữ liệu được lưu JSON cục bộ, không cần tạo bảng database.

## Cấu trúc và luồng xử lý

- [route/index.js](route/index.js): khai báo method/path và gắn route config.
- [route/SampleModuleWithMCPRoute.js](route/SampleModuleWithMCPRoute.js): Joi, mô tả tool, xác thực, rate limit.
- [manager/SampleModuleWithMCPManager.js](manager/SampleModuleWithMCPManager.js): handler Express dùng chung cho HTTP và MCP, xử lý lỗi.
- [SampleModuleWithMCPFunctions.js](SampleModuleWithMCPFunctions.js): nghiệp vụ và phân trang.
- [resourceAccess/SampleModuleWithMCPResourceAccess.js](resourceAccess/SampleModuleWithMCPResourceAccess.js): interface truy cập dữ liệu.
- [resourceAccess/SampleModuleWithMCPLocalStorage.js](resourceAccess/SampleModuleWithMCPLocalStorage.js): schema lưu trữ riêng và đọc/ghi JSON qua helper chung.
- [model/SampleModuleWithMCPResponseModel.js](model/SampleModuleWithMCPResponseModel.js): chỉ chọn các trường được trả ra ngoài, không phụ thuộc model đối tác.
- [SampleModuleWithMCPConstants.js](SampleModuleWithMCPConstants.js): enum, phân trang và mã lỗi.

Luồng HTTP: route → manager → functions → ResourceAccess → LocalStorage.

Luồng MCP: MCP client → MCP router → validate arguments → gọi HTTP nội bộ → cùng route/manager/functions.
Không tạo MCP server riêng hoặc nhân đôi nghiệp vụ. MCP tools và tài liệu API được sinh từ route đã đăng ký trong
[moduleRegistry](../../config/moduleRegistry.js), qua [mcpBuilder](../../config/mcpBuilder.js).

## API HTTP

Mọi API yêu cầu header `apikey` khớp biến môi trường `SYSTEM_API_KEY`.

| Method | Endpoint | Body |
| --- | --- | --- |
| POST | `/SampleModuleWithMCP/admin/createSampleRecord` | `{ "sampleName": "Ví dụ MCP", "sampleDescription": "Bản ghi tham khảo", "sampleStatus": "ACTIVE" }` |
| POST | `/SampleModuleWithMCP/admin/getSampleRecordList` | `{ "filter": { "sampleStatus": "ACTIVE" }, "skip": 0, "limit": 20 }` |
| POST | `/SampleModuleWithMCP/admin/getSampleRecordDetailById` | `{ "sampleRecordId": 1 }` |

Trạng thái: `ACTIVE` (mặc định), `INACTIVE`. Danh sách mặc định lấy mọi trạng thái, theo thứ tự tạo (ID tăng dần).
`sampleDescription` mặc định chuỗi rỗng; `limit` tối đa 100. Request schema không dùng chung với schema lưu trữ hoặc response model.

Kết quả thành công theo contract `data`, `total`, `totalNextPage`.
Với danh sách, `total` là tổng bản ghi khớp filter; `totalNextPage` là số bản ghi ở trang tiếp theo, không phải số trang còn lại.
Nếu bật response middleware chung, contract này nằm bên trong envelope của middleware.

Mã lỗi nghiệp vụ công khai: `SAMPLE_MCP_RECORD_NOT_FOUND`, `SAMPLE_MCP_STORAGE_FAILED`.
Không trả đường dẫn lưu trữ hay thông tin lỗi nội bộ qua MCP.

## Kết nối MCP trong VS Code

Thêm server sau vào cấu hình MCP của workspace; thay URL bằng địa chỉ backend đang chạy:

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "sample-mcp-api-key",
      "description": "SYSTEM_API_KEY của backend",
      "password": true
    }
  ],
  "servers": {
    "sample-module-with-mcp": {
      "type": "http",
      "url": "http://localhost:3000/mcp/SampleModuleWithMCP",
      "headers": {
        "apikey": "${input:sample-mcp-api-key}"
      }
    }
  }
}
```

Port `3000` chỉ là ví dụ; dùng port thực tế của backend. Dùng HTTPS khi kết nối từ xa.
Không commit API key vào repository hoặc đưa API key vào arguments/tool payload.

Endpoint `/mcp/SampleModuleWithMCP` dùng Streamable HTTP stateless; transport chỉ nhận POST.
`publicMcpAccess: true` giống DVCBaoHiemXaHoi: bỏ kiểm tra API key/IP ở tầng discovery của endpoint module,
**không bỏ xác thực API nghiệp vụ**. Header `apikey` vẫn bắt buộc khi gọi tool và được chuyển tiếp vào HTTP nội bộ.
Endpoint gốc `/mcp` vẫn yêu cầu API key và whitelist IP theo cấu hình chung.
Không gọi transport từ trình duyệt có header `Origin`; dùng MCP client.

### Quy trình gọi tool

1. Kết nối và initialize bằng MCP client, sau đó gọi `tools/list`.
2. Chọn tool theo mô tả/đường dẫn. Tên tool do hệ thống sinh từ method + path + hash; luôn lấy tên thực tế từ `tools/list`.
3. Gọi `tools/call` với arguments có section `payload`, không đưa body trực tiếp ở cấp arguments.

Ví dụ arguments cho tool tạo bản ghi (chỉ gọi sau khi người dùng xác nhận):

```json
{
  "payload": {
    "sampleName": "Ví dụ MCP",
    "sampleDescription": "Không dùng ThirdParty",
    "sampleStatus": "ACTIVE"
  }
}
```

Ví dụ arguments cho tool danh sách:

```json
{
  "payload": {
    "filter": { "sampleStatus": "ACTIVE" },
    "skip": 0,
    "limit": 20
  }
}
```

Ví dụ arguments cho tool chi tiết: `{ "payload": { "sampleRecordId": 1 } }`.
Lấy ID thực tế từ kết quả tạo/danh sách, không tự đoán ID.
Kết quả tool nằm trong `content[].text` dưới dạng JSON; lỗi tool có `isError: true`.
Builder chung hiện gắn annotation bảo thủ cho mọi tool, kể cả thao tác đọc; module không tự thay đổi cơ chế này.

Gợi ý yêu cầu AI: “Liệt kê bản ghi mẫu ACTIVE”, “Tạo bản ghi tên Ví dụ MCP sau khi tôi xác nhận”,
“Xem chi tiết bản ghi vừa tạo”.

## Lưu trữ và tái sử dụng

- File JSON tự tạo ở lần ghi đầu, dưới thư mục runtime riêng của entity, không đưa dữ liệu runtime vào Git.
- Helper dùng chung xếp hàng ghi trong một Node.js process và ghi file tạm rồi rename.
- Chỉ dùng một process/instance ghi dữ liệu; không dùng chung file giữa nhiều worker/container.
- Mount volume bền vững cho thư mục runtime khi deploy container. Đây là ví dụ tham khảo, không phải database cho production nhiều instance.
- Muốn chuyển database: thay triển khai ResourceAccess, giữ contract `insert`, `find`, `findById`; không cần đổi route/MCP.
- Muốn thêm tool: thêm handler, Joi schema và route; MCP tự sinh tool khi backend khởi động lại, không cần sửa MCP router.
- Tài liệu tự sinh: `/documentation/SampleModuleWithMCP/`.