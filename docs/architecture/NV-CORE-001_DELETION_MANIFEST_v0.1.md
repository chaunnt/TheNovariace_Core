# NV-CORE-001 — Deletion Manifest v0.1 (legacy game modules & old tests)

- Quest: NV-CORE-001 (Issue #18)
- Citizen: VERAN (Founding Engineer, CIT-0003 — role resolution recorded in PR #19, pending Founder merge)
- Ngày: 03/12/2026 · Base: `main` @ `5d8091b`
- Nguồn quyết định: Issue #13 (giữ Core trong repo này, xoá module game cũ + test cũ), Founder Decision Record 2026-12-02 (branch `auren/founder-decisions-20261202`, PR #19).
- Trạng thái: **đề xuất — chưa xoá file nào.** Việc xoá chỉ làm sau khi Founder duyệt manifest này (và các điểm ở §5).

## 1. Cách kiểm kê
- `find` toàn bộ `API/`, `ThirdParty/`, `public/`, `Test/`.
- `grep -rn -E "ZWorld|WorldTaskInfo|BaoHiemPhiNhanTho|SaladinPro"` trên `*.js, *.json, *.yml, *.md, *.html, *.txt` (trừ `node_modules/`, `docs/`) để tìm mọi tham chiếu chéo.
- `grep` các `require('…/Common/test/…')` để xác định helper test nào còn được dùng.
- Không chạy ứng dụng, không đụng `.env`.

## 2. Nhóm A — Xoá: module game ZWorld (45 file)
| Path | Số file | Lý do |
|---|---|---|
| `API/ZWorldUser/` | 6 | Hồ sơ người chơi, inventory game. Thuộc game ZWorldAdventure. |
| `API/ZWorldMeta/` | 14 | Định nghĩa class, skill, item, task mặc định của game (`data/ZWorldAdventure*`). |
| `API/ZWorldTaskInfo/` (gồm `test/`) | 14 | Nhiệm vụ & phần thưởng game; đăng ký trong registry dưới tên `WorldTaskInfo`. |
| `API/WorldTaskInfo/` | 1 | Chỉ còn 1 file test mồ côi (`test/WorldTaskInfoUserTest.spec.js`), không có module tương ứng. |
| `public/ZWorldAdventure/` | 10 | Client game (HTML + JS), `require` trực tiếp `API/ZWorldMeta/data/…`. |

Danh sách file đầy đủ: Phụ lục A.

## 3. Nhóm B — Xoá: test cũ (8 file, trong đó 3 file đã tính ở nhóm A)
| Path | Lý do |
|---|---|
| `API/ZWorldTaskInfo/test/*.spec.js` (2) | Test game; đã tính trong nhóm A. |
| `API/WorldTaskInfo/test/WorldTaskInfoUserTest.spec.js` (1) | Test game mồ côi; đã tính trong nhóm A. |
| `API/GPTContentWriter/test/StationNews_Admin.spec.js`, `StationNews_User.spec.js`, `StationNewsTestFunction.js` | Test "StationNews" kế thừa từ template KiemDinhOto: `require('../resourceAccess/StationNewsResourceAccess')` (file không tồn tại) và gọi `/StationNews/user/*` (route không được đăng ký) → không thể chạy. |
| `API/GPTContentWriter/test/GPTContentWriterFunctions_PostContent.spec.js`, `test/index.js` | Đang bị comment-out khỏi `Test/index.js`; gọi OpenAI thật. |

**Giữ lại (đề xuất):**
- `API/Common/test/Common.js`, `CommonTestFunctions.js`: helper dùng chung, test Core mới có thể dùng lại. Sau khi xoá, không còn file nào `require` chúng; nếu Founder muốn "sạch hẳn" thì xoá luôn (2 file).
- `API/SampleModule/test/*` (2): test mẫu của module template mà skill `.copilot/skills/` tham chiếu khi tạo module mới.
- `Test/index.js`: **giữ file, viết lại** chỉ trỏ tới test còn lại (tránh `mocha` không có spec nào).

## 4. Nhóm C — Phải sửa để không còn tham chiếu tới path bị xoá
| File | Tham chiếu hiện tại | Sửa dự kiến |
|---|---|---|
| `config/moduleRegistry.js` | Đăng ký `ZWorldUser`, `ZWorldMeta`, `WorldTaskInfo` và `ZWORLD_USER_NOT_REGISTERED_ERROR` trong `BaoHiemPhiNhanTho` | Bỏ 3 entry game (+ BaoHiem nếu §5.1 chọn xoá). |
| `config/middleware.js` | `verifyAppUserUUID`, `withAppUserUUIDPayload` phụ thuộc `ZWorldUserManager` + `ZWorldUserConstants` | Gỡ phần xác thực người chơi ZWorld. Core chưa có cơ chế định danh Citizen thay thế (xem §6). |
| `config/mcp.js` | Instructions/title "ZWorldAdventure", ví dụ `/ZWorldUser/...` | Đổi sang mô tả NOVARIACE Core, ví dụ dùng `SampleModuleWithMCP`. |
| `config/mcpFunctions.js` | Mô tả tool ví dụ path `/ZWorldUser/user/...` | Đổi ví dụ path. |
| `Test/index.js` | `require` 2 spec ZWorldTaskInfo | Viết lại (xem §3). |
| `package.json` (`scripts.test`) | `npm install --save mocha && mocha Test/index.js` (cài lại mocha mỗi lần chạy test) | Giữ lệnh `mocha Test/index.js`; bỏ `npm install --save` (mocha đã nằm trong dependencies). |
| `.github/workflows/Automation_Test.yml` | Chỉ chạy trên `master` (repo dùng `main`) | Đổi sang `main`. **File này cũng bị PR #20 sửa** → làm sau khi #20 merge để tránh xung đột. |
| `public/index.html` (16 chỗ), `public/loading.js`, `public/loading-worker.js`, `public/llms.txt` (2 chỗ) | Trang chủ + service worker nạp `ZWorldAdventure/ZWorldAdventure.html` | Thay bằng trang tĩnh tối giản của NOVARIACE hoặc xoá (xem §5.3). |

## 5. Cần Founder chốt trước khi xoá
1. **`API/BaoHiemPhiNhanTho/` (5 file) + `ThirdParty/SaladinPro/` (3 file).** Không phải game thuần (đăng nhập Saladin Pro), nhưng gắn chặt vào game: lưu kết quả thành inventory item "Saladin Scroll" qua `ZWorldUserManager.saveUniqueInventoryItem` và dùng middleware người chơi ZWorld. Xoá ZWorldUser thì module này không chạy được. VERAN đề xuất: **xoá cùng nhóm A**.
2. **`API/GPTContentWriter/` (module, không chỉ test).** Sinh bài quảng bá dịch vụ đăng kiểm/bảo hiểm (dữ liệu `AutoPost_MoiDichVuDoiTac_*`), kế thừa từ KiemDinhOto, không phải game. Theo quyết định ở #18 ("không xoá module không liên quan khi không có lý do rõ"), VERAN đề xuất: **giữ trong PR này**, xét riêng ở NV-004.
3. **Trang `public/` và dịch vụ đang chạy.** Backend `https://novariace.toritech.vn/mcp` hiện vẫn phục vụ MCP "ZWorldAdventure" (người chơi, nhiệm vụ, vật phẩm, bảo hiểm). Khi bản đã xoá được deploy, các API và client game này sẽ ngừng. Cần chốt: (a) tạo tag lưu trữ `archive/zworld-legacy-2026-12` trước khi merge (VERAN đề xuất), và/hoặc chuyển mã game sang repo riêng; (b) có chấp nhận dừng dịch vụ game trên domain hiện tại không.

## 6. Rủi ro
- **Định danh trên MCP:** sau khi gỡ `verifyAppUserUUID`, Core không còn route nào yêu cầu định danh người dùng; Citizen Identity (NV-002) chưa có code. Không mở thêm route "user" nào cho đến khi có mô hình định danh mới.
- **Dữ liệu:** `resourceAccess` của module game dùng LocalStorage (`*LocalStorage.js`), không có migration Knex/MySQL. Dữ liệu người chơi trên server đang chạy (nếu có) **không** bị xoá bởi PR này; xử lý dữ liệu đó là việc của Founder.
- **CI:** hiện CI không chạy cho PR (nhánh `master`). Kết quả test của PR xoá sẽ là kết quả chạy tay, ghi rõ lệnh.
- PR xoá đụng tới phân quyền (middleware) và dữ liệu → **cần Human Founder phê duyệt**.

## 7. Đặt tên module mới
Áp dụng quy tắc Founder: ≥ 3 từ có nghĩa, chung tiền tố. Theo đề xuất của AUREN: `Nova<Domain><Capability>` (ví dụ `NovaCitizenIdentity`, `NovaQuestManagement`, `NovaGovernanceAudit`). PR xoá **không** tạo module mới; quy tắc sẽ được ghi vào `docs/architecture/` và áp dụng từ module Core đầu tiên.

## 8. Kế hoạch thực hiện (sau khi duyệt)
1. Founder tạo tag lưu trữ (nếu chọn ở §5.3).
2. Trên branch `veran/nv-core-001-legacy-cleanup`: `git rm` nhóm A, B (+ §5.1 nếu duyệt); sửa nhóm C.
3. Kiểm tra: `grep -rn -E "ZWorld|WorldTaskInfo"` (trừ `docs/`) trả về rỗng; `node -e "require('./config/moduleRegistry')"` không lỗi; `npx mocha Test/index.js` (ghi kết quả thật); khởi động `node app.js` với env test và gọi `POST /mcp` `tools/list`.
4. Mở PR: `Closes #18`, Reviewer: AUREN, Founder phê duyệt.

## Phụ lục A — Danh sách file nhóm A
```
API/ZWorldUser/ZWorldUserConstants.js
API/ZWorldUser/ZWorldUserFunctions.js
API/ZWorldUser/manager/ZWorldUserManager.js
API/ZWorldUser/resourceAccess/ZWorldUserLocalStorage.js
API/ZWorldUser/route/ZWorldUserRoute.js
API/ZWorldUser/route/index.js
API/ZWorldMeta/data/ZWorldAdventureCharacterClassDefinitions.js
API/ZWorldMeta/data/ZWorldAdventureCharacterSkillsDefinitions.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskDataFactory.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskData_Archer.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskData_Assassin.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskData_Mage.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskData_Newbie.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskData_Priest.js
API/ZWorldMeta/data/ZWorldAdventureDefaultTaskData_Warrior.js
API/ZWorldMeta/data/ZWorldAdventureInventoryItemDefinitions.js
API/ZWorldMeta/data/ZWorldAdventureWorldMetaDefinitions.js
API/ZWorldMeta/manager/ZWorldMetaManager.js
API/ZWorldMeta/route/ZWorldMetaRoute.js
API/ZWorldMeta/route/index.js
API/ZWorldTaskInfo/README.md
API/ZWorldTaskInfo/ZWorldTaskInfoConstants.js
API/ZWorldTaskInfo/ZWorldTaskInfoFunctions.js
API/ZWorldTaskInfo/ZWorldTaskInfoRewardFunctions.js
API/ZWorldTaskInfo/data/NewbieTaskData.js
API/ZWorldTaskInfo/manager/ZWorldTaskInfoManager.js
API/ZWorldTaskInfo/resourceAccess/ZWorldTaskInfoLocalStorage.js
API/ZWorldTaskInfo/resourceAccess/ZWorldTaskInfoUserLocalStorage.js
API/ZWorldTaskInfo/resourceAccess/ZWorldTaskUserLocalStorage.js
API/ZWorldTaskInfo/route/ZWorldTaskInfoRoute.js
API/ZWorldTaskInfo/route/ZWorldTaskInfoUserRoute.js
API/ZWorldTaskInfo/route/index.js
API/ZWorldTaskInfo/test/ZWorldTaskInfoConfirmationTest.spec.js
API/ZWorldTaskInfo/test/ZWorldTaskInfoUserTest.spec.js
API/WorldTaskInfo/test/WorldTaskInfoUserTest.spec.js
public/ZWorldAdventure/ZWorldAdventure.html
public/ZWorldAdventure/ZWorldAdventureGameFunctions.js
public/ZWorldAdventure/ZWorldAdventureStyles.js
public/ZWorldAdventure/ZWorldAdventureSystemCommonFunc.js
public/ZWorldAdventure/ZWorldAdventureSystemEnvironments.js
public/ZWorldAdventure/archievements/ZWorldAdventureCharacterSkills.js
public/ZWorldAdventure/archievements/ZWorldAdventureCharacterStats.js
public/ZWorldAdventure/archievements/ZWorldAdventureCharacterTask.js
public/ZWorldAdventure/archievements/ZWorldAdventureInventoryCloud.js
public/ZWorldAdventure/archievements/ZWorldAdventureInventoryVault.js
```

Nhóm B (ngoài nhóm A):
```
API/GPTContentWriter/test/GPTContentWriterFunctions_PostContent.spec.js
API/GPTContentWriter/test/StationNewsTestFunction.js
API/GPTContentWriter/test/StationNews_Admin.spec.js
API/GPTContentWriter/test/StationNews_User.spec.js
API/GPTContentWriter/test/index.js
```

Nhóm §5.1 (chờ Founder):
```
API/BaoHiemPhiNhanTho/BaoHiemPhiNhanThoConstants.js
API/BaoHiemPhiNhanTho/BaoHiemPhiNhanThoFunctions.js
API/BaoHiemPhiNhanTho/manager/BaoHiemPhiNhanThoManager.js
API/BaoHiemPhiNhanTho/route/BaoHiemPhiNhanThoRoute.js
API/BaoHiemPhiNhanTho/route/index.js
ThirdParty/SaladinPro/SaladinProAPI.js
ThirdParty/SaladinPro/SaladinProConstant.js
ThirdParty/SaladinPro/SaladinProFunctions.js
```

## Phụ lục B — Quyết định Founder & phạm vi đã thực hiện (03/12/2026)
Founder (anh Châu, trả lời trực tiếp VERAN ngày 03/12/2026):
- PR #22 **chỉ xoá module**; **không sửa cấu trúc MCP và các phần khác** (cấu trúc dự án đã tạm ổn).
- #23: **xoá** `API/BaoHiemPhiNhanTho` + `ThirdParty/SaladinPro`.
- #24: **không cần** tag lưu trữ / phương án dừng dịch vụ.

Do đó §4 (nhóm C) và §5.3 thu hẹp lại như sau:
- **Đã xoá:** toàn bộ nhóm A, nhóm B, nhóm §5.1.
- **Đã sửa (tối thiểu, bắt buộc để app khởi động được):**
  - `config/moduleRegistry.js`: bỏ entry `ZWorldUser`, `ZWorldMeta`, `WorldTaskInfo`, `BaoHiemPhiNhanTho`.
  - `config/middleware.js`: bỏ `verifyAppUserUUID`, `withAppUserUUIDPayload` và các `require` tới `API/ZWorldUser` (chỉ module game dùng); bỏ import `joi` không còn dùng.
  - `Test/index.js`: bỏ 2 spec game, trỏ tới `API/SampleModule/test/SampleModuleFunctions.spec.js` (unit test thuần, không cần DB).
- **Không sửa (theo Founder):** `config/mcp.js`, `config/mcpFunctions.js` (còn chữ/ví dụ ZWorld trong mô tả), `public/index.html`, `public/loading*.js`, `public/llms.txt` (còn trỏ tới client game đã xoá), `package.json`, CI workflow, `.github/tasks/Task1–5.MD`.
- **Giữ:** `API/GPTContentWriter` (module), `API/Common/test/*`, `API/SampleModule/test/*`.
