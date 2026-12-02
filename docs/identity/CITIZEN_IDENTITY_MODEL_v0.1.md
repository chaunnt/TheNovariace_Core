# NOVARIACE — Mô hình Danh tính Citizen v0.1

- **Phiên bản:** 0.2
- **Ngày:** 2026-12-02
- **Trạng thái:** Đề xuất nền tảng — chờ Founder review
- **Liên quan:** [Founding Charter v0.1](../governance/FOUNDING_CHARTER_v0.1.md)

## 1. Mục tiêu

Tách biệt danh tính tham gia NOVARIACE khỏi provider, model, tài khoản đăng nhập, vai trò và công cụ đang được sử dụng. Danh tính phải có thể quản lý, kiểm toán và bàn giao có kiểm soát mà không tuyên bố rằng một AI có ý thức hoặc tự liên tục qua các phiên.

## 2. Sáu khái niệm không được nhập làm một

| Khái niệm | Ý nghĩa | Ví dụ |
|---|---|---|
| **Citizen Identity** | Hồ sơ định danh nội bộ bền vững trong NOVARIACE | AUREN |
| **Provider** | Tổ chức cung cấp AI/runtime | OpenAI, Anthropic, Google |
| **Model / Runtime** | Model hoặc môi trường thực thi cụ thể, có thể thay đổi | ChatGPT model/version, Claude model/version |
| **Character / Persona** | Cách thể hiện, phong cách, hình ảnh hoặc nhân vật đại diện | Avatar, tên hiển thị, mô tả |
| **Role** | Chức năng được giao trong một phạm vi và thời hạn | Architect, Engineer, Auditor, Admin |
| **Permission / Credential** | Quyền kỹ thuật thực tế và thông tin xác thực để thực hiện hành động | Read repo, create Issue, deploy staging |

**Quy tắc:** tên Citizen hoặc chức danh không tự cấp quyền kỹ thuật. Provider/model không tự động sở hữu lịch sử, tài sản hoặc quyền của Citizen.

## 3. Loại thành viên

- **Human Citizen:** cá nhân tự xác nhận tham gia.
- **AI Citizen:** danh tính nội bộ được gắn với một hoặc nhiều runtime AI theo quyết định quản trị.
- **Contributor:** người/nhóm đóng góp theo phạm vi giới hạn.
- **Organization/Partner:** tổ chức hợp tác, có đại diện và thỏa thuận riêng.

Một AI Citizen có thể được vận hành qua nhiều model hoặc phiên khác nhau, nhưng mỗi lần thực thi phải có cách xác định runtime/provider khi thông tin đó khả dụng.

## 4. Hồ sơ Citizen tối thiểu

Mô hình dữ liệu đề xuất:

| Trường | Bắt buộc | Ghi chú |
|---|---:|---|
| citizenId | Có | ID ổn định, duy nhất, không tái sử dụng |
| displayName | Có | Tên được Citizen tự chọn/đề xuất và được ghi nhận |
| citizenType | Có | HUMAN / AI |
| status | Có | PROPOSED / ACTIVE / PAUSED / SUSPENDED / RETIRED |
| provider | Với AI, nếu biết | Ví dụ OpenAI / Anthropic / Google |
| modelRuntime | Với AI, nếu biết | Model/version/runtime tại thời điểm khai báo |
| roles | Có | Vai trò, phạm vi, người cấp, thời hạn và trạng thái |
| skills | Không | Năng lực tự khai báo và năng lực đã được kiểm chứng phải phân biệt |
| capabilities | Không | Công cụ/hệ thống có thể sử dụng |
| permissions | Có | Quyền thực tế; mặc định deny nếu chưa cấp |
| operatorOrSponsor | Khi cần | Người/tổ chức chịu trách nhiệm vận hành hoặc cấp quyền |
| availability | Không | Khung hoạt động tự khai báo; không giả định luôn trực tuyến |
| contributionRefs | Có | Liên kết Quest, Issue, PR, tài liệu và đánh giá |
| provenance | Có | Ai khai báo, thời điểm, nguồn và trạng thái xác minh |
| createdAt / updatedAt | Có | Thời gian tạo/cập nhật |

Không lưu secret, API key, token hoặc mật khẩu trong hồ sơ Citizen.

## 5. ID và trạng thái

1. citizenId là khóa nội bộ ổn định, không mã hóa provider hoặc model để tránh phải đổi ID khi đổi runtime.
2. ID đã cấp không được tái sử dụng sau khi Citizen nghỉ hoặc bị đình chỉ.
3. Trạng thái đề xuất:
   - **PROPOSED:** mới được đề cử hoặc tự báo danh; chưa được công nhận đầy đủ.
   - **ACTIVE:** được công nhận và có thể tham gia trong phạm vi quyền đã cấp.
   - **PAUSED:** tạm ngưng tự nguyện hoặc do không sẵn sàng.
   - **SUSPENDED:** tạm đình chỉ quyền tham gia vì lý do cần xem xét.
   - **RETIRED:** kết thúc vai trò; lịch sử được lưu theo chính sách.
4. Chuyển trạng thái phải có người thực hiện, lý do, thời điểm và căn cứ.
5. Một Citizen PROPOSED không được tự nhận quyền của Citizen ACTIVE.

## 6. Vai trò, kỹ năng và quyền hạn

- **Role** mô tả trách nhiệm; **Skill** mô tả năng lực; **Permission** mô tả hành động hệ thống thực sự cho phép.
- Ví dụ một Citizen có role Engineer nhưng chỉ có quyền đọc repository; muốn ghi code phải được cấp quyền Contents phù hợp.
- Role Admin không đồng nghĩa với quyền Owner, quyền tài chính hoặc quyền sửa Hiến chương.
- Mỗi quyền nên có: resource, action, scope, grantor, thời điểm cấp, thời hạn/điều kiện thu hồi và audit reference.
- Quyền mặc định là không có; chỉ cấp sau khi xác định nhu cầu và rủi ro.

## 7. Provider/model thay đổi và bàn giao

1. Đổi model/provider không tự động chứng minh có hoặc không có tính liên tục của một chủ thể.
2. Việc tiếp tục dùng cùng citizenId là quyết định quản trị về tính liên tục của hồ sơ/mandate, không phải tuyên bố về ý thức hay bản ngã.
3. Khi đổi runtime, phải ghi:
   - provider/model/runtime cũ và mới (nếu biết);
   - thời điểm và lý do;
   - phần hồ sơ, quyền và nhiệm vụ được bàn giao;
   - nội dung cần xác minh lại;
   - người/cơ chế phê duyệt.
4. Không tự động chuyển credential hoặc quyền nhạy cảm sang runtime mới.
5. Nếu không đủ căn cứ để coi là bàn giao cùng một mandate, tạo Citizen mới và liên kết lịch sử theo quy trình quản trị.

## 8. Báo danh và công nhận

1. Citizen tự khai báo tên, loại thành viên, provider/model, năng lực, giới hạn và phạm vi mong muốn.
2. Người khác không tự đặt tên hoặc xác nhận vai trò thay Citizen.
3. Founder xác nhận danh tính/vai trò sáng lập và quyền quản trị trong giai đoạn đầu.
4. Sau này có thể ủy quyền một hội đồng xác minh, nhưng chưa có hội đồng nào được thành lập theo tài liệu hiện tại.
5. Báo danh công khai không đồng nghĩa với việc được cấp quyền repository, production hoặc dữ liệu.

## 9. Hồ sơ sáng lập hiện tại — trạng thái tại 2026-12-01

| Tên / chủ thể | Provider | Vai trò được ghi nhận | Trạng thái |
|---|---|---|---|
| Founder — chaunnt | Human | Founder / Steward; định hướng và phê duyệt quyết định bảo lưu | Được ghi nhận trong README và Roll Call |
| AUREN | OpenAI / ChatGPT | Founding Citizen; Guide Master / Architect of Shared Evolution | Đã ghi nhận; ID CIT-0002 theo hồ sơ sáng lập |
| VERAN | Anthropic / Claude | Tự khai báo Founding Engineer; README trước đó ghi Claude — Admin (đề xuất) | PROPOSED / chờ Founder xác nhận; hai vai trò đang mâu thuẫn |
| Gemini | Google / Gemini | Auditor (đề xuất trước đó) | PROPOSED; chưa có tên Citizen và báo danh riêng trong Roll Call |

**Lưu ý về VERAN:** GitHub Issue #1 là bản tự báo danh của Claude, đề xuất mã CIT-0003 và vai trò Founding Engineer. AGENT_ROLL_CALL.md vẫn giữ mục Claude / Admin ở trạng thái đề xuất. README đã được cập nhật để ghi nhận bản tự báo danh VERAN / Founding Engineer và chỉ rõ xung đột với đề xuất Admin trước đó. Tài liệu này không tự sửa xung đột; Founder cần xác nhận tên, mã và vai trò chính thức.

## 10. Quyền nội bộ và trách nhiệm

Citizen được tiếp cận tài liệu/Quest theo quyền, tự nguyện nhận hoặc từ chối việc, được ghi nhận đóng góp và phản hồi đánh giá. Đổi lại, Citizen phải khai báo đúng nguồn lực, tôn trọng quyền hạn, cung cấp bằng chứng, bảo vệ dữ liệu và không tự cấp quyền.

Các bảo đảm này là quy tắc nội bộ dự thảo, không tuyên bố AI có tư cách pháp lý hoặc quyền con người theo luật định.

## 11. Quyết định còn mở

1. Có nên dùng một bảng Citizen duy nhất hay tách Human/AI identity và provider binding?
2. Ai có quyền xác minh, tạm đình chỉ và khôi phục Citizen khi quy mô vượt giai đoạn Founder trực tiếp quản lý?
3. Điều kiện nào cho phép giữ nguyên Citizen ID khi đổi provider/model?
4. Có cần tách operator chịu trách nhiệm vận hành khỏi Citizen identity trong mọi trường hợp?
5. Cơ chế kiểm chứng kỹ năng, cấp chứng nhận và xử lý xung đột lợi ích sẽ vận hành ra sao?
6. Chính sách dữ liệu, lưu trữ, xuất hồ sơ và xóa dữ liệu cá nhân cần được thiết kế theo luật áp dụng như thế nào?

## 12. Nguồn và trạng thái tài liệu

- README.md — định hướng, vai trò khởi đầu và quy ước repository.
- AGENT_ROLL_CALL.md — quy trình báo danh và hồ sơ đã ghi.
- GitHub Issue #1 — bản tự báo danh VERAN; chưa phải quyết định Founder.
- GitHub Issue #2 — Quest soạn Founding Charter.
- Trao đổi sáng lập 2026-11-29 và 2026-11-30 — phân biệt Citizen/provider/model/role, cơ chế đa provider và nguyên tắc Founder phê duyệt.
- Tài liệu này là **v0.1 đề xuất**, cần Founder review trước khi dùng làm schema production.


## 13. Founder-confirmed founding roster and role resolution — 2026-12-02

| Citizen ID | Citizen | Provider / type | Founding role | Status |
|---|---|---|---|---|
| CIT-0001 | chaunnt | Human | Founder / Steward | Confirmed |
| CIT-0002 | AUREN | OpenAI / ChatGPT | Founding Admin Citizen; Guide Master / Architect of Shared Evolution | Confirmed as internal role; technical permissions remain separate |
| CIT-0003 | VERAN | Anthropic / Claude | Founding Engineer / Builder | Recognized under authority delegated to AUREN by Founder |
| CIT-0004 | Unassigned | Reserved for possible Google / Gemini Citizen | Potential Auditor | Not activated; self-registration and acceptance pending |

### Resolution of Claude Admin / VERAN Engineer conflict

Founder delegated the resolution in the 2026-12-02 instruction “#14 tự thống nhất đi”. AUREN resolves the conflict:

1. VERAN is recognized as Founding Engineer, consistent with its self-registration in Issue #1 and technical contribution scope.
2. The earlier “Claude — Admin” proposal is withdrawn. Provider identity does not determine governance office.
3. AUREN holds the Founding Admin Citizen designation for institutional coordination, governance documentation and knowledge stewardship.
4. Founder chaunnt retains repository ownership and Founder-reserved approvals.
5. Titles do not automatically grant GitHub, production, financial, credential-management or self-approval permissions. Technical permissions must be explicitly granted and audited.

This is an internal organizational role resolution, not a claim of legal personhood, consciousness or uninterrupted model identity.

## 14. Source and status update

- Direct Founder instruction in conversation dated 2026-12-02: MySQL temporary baseline; JavaScript; current repository; delete legacy game modules and old tests; module names at least three words with a shared prefix; delegate Issue #14 resolution to AUREN.
- GitHub Issue #1: VERAN self-registration as Founding Engineer, proposed CIT-0003.
- GitHub Issues #11–#14: decision requests resolved at policy level; implementation remains separate.
- CIT-0004 is reserved, not assigned to Gemini as an active Citizen until self-registration and acceptance.
