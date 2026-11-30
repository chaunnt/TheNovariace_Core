# WorldTaskInfo

Module quản lý **định nghĩa nhiệm vụ**, chưa quản lý tiến độ của từng người chơi hoặc phát thưởng.
Luồng xử lý: route (Joi/auth/config) → manager (handler HTTP/nghiệp vụ) → WorldTaskInfoLocalStorage → LocalStorageFunctions.
Route chỉ export config, `handler` là tên hàm export từ manager, giống SampleModule.

## API

Tất cả endpoint dùng POST. API admin và user được tách đường dẫn và xác thực riêng.

### Admin

Yêu cầu header `apikey` khớp `SYSTEM_API_KEY`. Admin được xem tất cả trạng thái và quản lý CRUD.

| Endpoint | Payload |
| --- | --- |
| `/WorldTaskInfo/admin/insertWorldTask` | Thông tin nhiệm vụ; bắt buộc `taskName` |
| `/WorldTaskInfo/admin/getWorldTaskList` | `{ "filter": {}, "skip": 0, "limit": 20, "order": { "key": "worldTaskInfoId", "value": "desc" } }` |
| `/WorldTaskInfo/admin/getWorldTaskDetailById` | `{ "worldTaskInfoId": 1 }` |
| `/WorldTaskInfo/admin/updateWorldTaskById` | `worldTaskInfoId` và ít nhất một trường cần sửa |
| `/WorldTaskInfo/admin/deleteWorldTaskById` | `{ "worldTaskInfoId": 1 }` |

### User

Yêu cầu header `Authorization: Bearer <JWT>` hợp lệ, ký bằng `JWT_SECRET`.
User chỉ xem nhiệm vụ `ACTIVE`, có thể nhận nhiệm vụ và cập nhật trạng thái tiến độ.

| Endpoint | Payload |
| --- | --- |
| `/WorldTaskInfo/user/getUserWorldTaskList` | Filter, phân trang và sắp xếp giống admin; `taskStatus` chỉ chấp nhận `ACTIVE` nếu truyền vào |
| `/WorldTaskInfo/user/getUserWorldTaskDetailById` | `{ "worldTaskInfoId": 1 }` |
| `/WorldTaskInfo/user/acceptUserWorldTask` | `AppUserUUID` và task có trạng thái `ACCEPTED` |
| `/WorldTaskInfo/user/updateUserWorldTaskStatus` | `{ "AppUserUUID": "...", "taskKey": "...", "status": "COMPLETED" }` |

API cập nhật trạng thái chỉ nhận `ACCEPTED` hoặc `COMPLETED`; thời điểm hoàn thành do server ghi vào `completedAt`. Task không thuộc user trả `WORLD_TASK_USER_TASK_NOT_FOUND`.

Manager luôn áp đặt `ACTIVE` cho danh sách user. Chi tiết nhiệm vụ `DRAFT`, `INACTIVE` hoặc đã xóa trả `WORLD_TASK_NOT_FOUND`.
Lịch mở và cấp tối thiểu vẫn chỉ là metadata, chưa lọc theo người chơi.
Các đường dẫn CRUD cũ không còn được đăng ký; client cần chuyển sang nhánh `/admin` hoặc `/user`.
MCP giữ cấu hình public hiện tại, nhưng từng API vẫn kiểm tra API key hoặc JWT tương ứng.

Kết quả thành công có `data`, `total`, `totalNextPage`. `totalNextPage` là số bản ghi ở trang tiếp theo, không phải số trang còn lại.
`filter` so khớp chính xác các trường được khai báo trong route; mặc định không trả nhiệm vụ đã xóa mềm.
`limit` tối đa 100. Các khóa sắp xếp: `worldTaskInfoId`, `taskName`, `requiredLevel`, `createdAt`, `updatedAt`.

## Model

- `worldTaskInfoId`: ID số nguyên tự tăng, không tái sử dụng khi xóa.
- `taskName`, `taskDescription`: tên và mô tả.
- `taskType`: MAIN, SIDE (mặc định), DAILY, WEEKLY, EVENT.
- `taskStatus`: DRAFT (mặc định), ACTIVE, INACTIVE; đây là trạng thái định nghĩa, không phải tiến độ người chơi.
- `difficulty`: EASY, NORMAL (mặc định), HARD, EPIC, LEGENDARY.
- `requiredLevel`: cấp tối thiểu, mặc định 1.
- `objectives`: danh sách `{ objectiveKey, description, targetType, targetId?, targetAmount }`.
- `currencyRewards`: danh sách `{ currencyType, amount }`.
- `experienceRewards`: danh sách `{ experienceType, amount }`.
- `reputationRewards`: danh sách `{ reputationType, amount }`.
- `repeatType`: NONE (mặc định), DAILY, WEEKLY, UNLIMITED; `cooldownSeconds` mặc định 0.
- `availableFrom`, `availableUntil`: chuỗi ISO 8601 có timezone (khuyến nghị UTC), hoặc `null` nếu không giới hạn.
- `location`, `giverNpcCode`, `iconUrl`, `tags`: thông tin hiển thị và phân loại.
- `createdAt`, `updatedAt`, `isDeleted`: do hệ thống quản lý, không nhận qua API ghi dữ liệu.

Mỗi nhóm phần thưởng hỗ trợ nhiều loại, không cho trùng loại trong cùng một nhóm. Enum dùng chung trong module:
- Tiền: `GOLD`, `GEM`.
- Kinh nghiệm: `CHARACTER_XP`, `CRAFTING_XP`.
- Danh vọng: `CITY_REPUTATION`.
- Mục tiêu: `KILL`, `COLLECT`, `TALK`.

Các enum nằm trong [WorldTaskInfoConstants.js](WorldTaskInfoConstants.js), dùng chung cho route và LocalStorage.
Muốn bổ sung loại mới cần thêm vào enum trước. Dữ liệu JSON cũ chứa loại ngoài enum cần được rà soát trước khi sử dụng.
`requiredLevel` là cấp số nguyên; giới hạn và giá trị mặc định dùng chung qua `WORLD_TASK_REQUIRED_LEVEL`.
`amount` là số nguyên dương theo **đơn vị nhỏ nhất** của từng loại (tiền có phần lẻ cần quy đổi trước), tối đa `Number.MAX_SAFE_INTEGER`.
Không có phần thưởng thì dùng mảng rỗng. Khi cập nhật một mảng, mảng mới thay thế toàn bộ mảng cũ; gửi `[]` để xóa.
`objectiveKey` là duy nhất trong một nhiệm vụ. `targetType` phải thuộc enum mục tiêu.
Lịch mở và cấu hình lặp chỉ là metadata; chưa có bộ thực thi nhiệm vụ, reset định kỳ hay tự động phát thưởng.

## Lưu trữ và chuyển database

- Helper dùng chung: [LocalStorageFunctions](../ApiUtils/LocalStorageFunctions.js), không phụ thuộc WorldTaskInfo hay database.
- File runtime tự tạo khi ghi lần đầu: `running/WorldTaskInfo/WorldTaskInfo.json`.
- Nếu file mới chưa tồn tại, helper đọc file cũ `running/localstorage/WorldTaskInfo.json`; lần ghi tiếp theo lưu sang đường dẫn mới, không xóa file cũ.
- Cấu trúc document: `{ "lastId": 0, "records": [] }`. Không cần khởi tạo database hoặc thêm dependency.
- Từng thao tác ghi được xếp hàng trong **một Node.js process**, ghi file tạm rồi rename để tránh đọc file ghi dở.
- File JSON lỗi không bị coi là dữ liệu rỗng hoặc tự ghi đè. Lỗi lưu trữ trả mã `WORLD_TASK_STORAGE_FAILED`.
- Chỉ dùng **một process/instance ghi dữ liệu**, không chạy cluster/PM2 nhiều worker cùng dùng file này.
- Khi deploy container, mount volume bền vững cho thư mục runtime; backup dữ liệu trước khi triển khai hoặc di chuyển.
- Model Joi lưu trữ nằm trực tiếp trong [resourceAccess/WorldTaskInfoLocalStorage.js](resourceAccess/WorldTaskInfoLocalStorage.js), kiểm tra dữ liệu đọc/ghi, không dùng chung với schema request trong route.
- Khi chuyển sang DB, tạo ResourceAccess với model database riêng và thay import trong manager,
  giữ contract `insert`, `find`, `findById`, `count`, `updateById`, `deleteById` (trả bản ghi cho thao tác ghi).
  Các mảng có thể lưu ở cột JSON hoặc bảng con; giữ ID và timestamps khi import, tiếp tục sequence sau ID lớn nhất.
  `updateById` nhận `expectedRecord` tùy chọn để so sánh lịch mở cũ trong cùng thao tác cập nhật, tránh ghi lịch không hợp lệ khi có request đồng thời.

Mã lỗi nghiệp vụ: `WORLD_TASK_NOT_FOUND`, `WORLD_TASK_INVALID_TIME_RANGE`, `WORLD_TASK_UPDATE_CONFLICT`, `WORLD_TASK_EMPTY_UPDATE`, `WORLD_TASK_STORAGE_FAILED`.
Manager trả HTTP 400 với `WORLD_TASK_EMPTY_UPDATE` khi payload cập nhật chỉ có ID.