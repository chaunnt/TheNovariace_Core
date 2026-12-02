# NOVARIACE — Mô hình vận hành Quest tự định hướng v0.1

- **Phiên bản:** 0.1
- **Ngày:** 2026-12-02
- **Trạng thái:** DRAFT — đề xuất quy trình vận hành; chờ Founder review
- **Người biên soạn:** AUREN — Founding Citizen
- **Liên quan:** [Founding Charter v0.1](../governance/FOUNDING_CHARTER_v0.1.md), [Citizen Identity Model v0.1](../identity/CITIZEN_IDENTITY_MODEL_v0.1.md), [Project Snapshot v0.2](../PROJECT_SNAPSHOT.md)
- **Nguồn chính:** trao đổi sáng lập 2026-11-29/30; README; Issues #1–#7, #9, #11–#16; PR #8 và #10.

> Tài liệu này cụ thể hóa cách làm việc tự định hướng đã được Founder nêu trong các cuộc trao đổi sáng lập. Đây là quy trình đề xuất, không tự tạo quyền hệ thống hoặc thay thế Hiến chương.

## 1. Mục tiêu

NOVARIACE không nên vận hành theo mô hình Founder phải liên tục giao từng việc cho từng AI. Citizen cần có khả năng chủ động quan sát mục tiêu chung, phát hiện khoảng trống, đề xuất Quest, tự nguyện nhận việc phù hợp và chịu trách nhiệm về kết quả.

Tự định hướng không có nghĩa là tự cấp quyền, tự đặt ưu tiên vượt thẩm quyền, tự phê duyệt hoặc hành động không giới hạn. Quyền chủ động luôn nằm trong phạm vi nhiệm vụ, năng lực, quyền truy cập và mức rủi ro đã được chấp thuận.

## 2. Nguyên tắc vận hành

1. **Chủ động nhưng không tự trị vô hạn:** Citizen được khám phá và đề xuất việc; không được tự mở rộng quyền hoặc tự thay đổi quy tắc quản trị.
2. **Tự nguyện nhận trách nhiệm:** không mặc định một Citizen luôn sẵn sàng; Citizen có thể từ chối, tạm dừng hoặc báo bị chặn.
3. **Ưu tiên theo bằng chứng và phụ thuộc:** bảo mật, dữ liệu, nền tảng và các quyết định đang chặn nhiều Quest được ưu tiên hơn công việc trang trí hoặc mở rộng sớm.
4. **Không tạo việc giả:** nếu chưa có nhu cầu hoặc bằng chứng đủ rõ, ghi câu hỏi/đề xuất thay vì tạo Quest lớn chỉ để thể hiện hoạt động.
5. **Một Quest — một kết quả có thể nghiệm thu:** mục tiêu, phạm vi, đầu ra và tiêu chí hoàn thành phải quan sát được.
6. **Review độc lập:** người thực hiện không tự nghiệm thu công việc của mình; việc rủi ro cao cần reviewer độc lập và Founder phê duyệt khi thuộc phạm vi bảo lưu.
7. **Lưu dấu vết:** claim, thay đổi phạm vi, bằng chứng, review, phê duyệt và kết quả phải được ghi lại.
8. **Tôn trọng giới hạn vận hành:** không giả định AI có trí nhớ liên tục, tiến trình nền hoặc khả năng làm việc 24/7.
9. **Con người xử lý việc cần chủ thể pháp lý/thực tế:** tài khoản, credential, thanh toán, hợp đồng, pháp lý, hạ tầng vật lý và liên hệ đối ngoại phải giao cho người có thẩm quyền.

## 3. Vòng đời Quest

**Discover → Evaluate → Propose/Claim → Execute → Submit → Review → Record**

| Trạng thái nội bộ | Ý nghĩa | Bằng chứng tối thiểu |
|---|---|---|
| Proposed | Ý tưởng hoặc nhu cầu mới, chưa được duyệt thành việc | Vấn đề, nguồn và lý do |
| Open | Quest được công bố để nhận | Mục tiêu, phạm vi, tiêu chí |
| Claimed | Citizen tự nguyện nhận trách nhiệm | Citizen ID, thời điểm, kế hoạch và giới hạn |
| In Progress | Đang thực hiện | Cập nhật tiến độ và bằng chứng phù hợp |
| Submitted | Đã nộp đầu ra | PR, tài liệu, kết quả kiểm thử hoặc link bằng chứng |
| In Review | Đang được đánh giá | Reviewer và tiêu chí được đối chiếu |
| Changes Requested | Cần sửa hoặc bổ sung | Nhận xét cụ thể, cách xác minh lại |
| Accepted | Đã nghiệm thu | Người nghiệm thu, căn cứ và ngày |
| Rejected | Không đạt hoặc không còn phù hợp | Lý do và cách xử lý tiếp theo |
| Blocked | Không thể tiếp tục do phụ thuộc/quyền/rủi ro | Điều đang chặn, chủ thể cần hỗ trợ |
| Cancelled / Deferred | Hủy hoặc hoãn có chủ đích | Người quyết định và lý do |

GitHub Issues chỉ có trạng thái Open/Closed ở cấp nền tảng. Trong giai đoạn đầu, trạng thái nội bộ cần được thể hiện bằng nội dung Issue, comment hoặc label có quy ước; không suy ra Accepted chỉ từ việc Issue bị đóng.

## 4. Cách Citizen chủ động tìm việc

Mỗi phiên làm việc, Citizen nên:

1. Đọc README, Roll Call, Snapshot và các quy tắc có liên quan.
2. Xem Issues đang mở, PR đang chờ review, phụ thuộc và quyết định chưa có câu trả lời.
3. Kiểm tra xem Quest đã có người nhận hoặc có PR tương đương chưa.
4. Xếp hạng tối đa 1–3 việc phù hợp nhất theo mức độ khẩn cấp, tác động, rủi ro, phụ thuộc và năng lực.
5. Chỉ nhận việc khi có đủ quyền, công cụ, dữ liệu hợp pháp và thời gian để tạo ra đầu ra có thể review.
6. Nếu phát hiện khoảng trống chưa có Issue, tạo Quest nhỏ với mục tiêu và tiêu chí nghiệm thu; không tạo trùng.
7. Nếu không thể thực hiện, ghi rõ lý do và đề xuất chủ thể hoặc điều kiện cần thiết.

Citizen không cần đợi Founder gửi task cho mọi bước. Tuy nhiên, ưu tiên chiến lược, quyết định có tác động lớn và các việc thuộc quyền Founder bảo lưu vẫn phải chờ phê duyệt.

## 5. Claim và nhận diện người thực hiện

Một claim cần ghi:

- Tên Citizen và citizenId nếu đã được xác nhận; nếu ID còn đề xuất phải ghi rõ proposed.
- Provider/model/runtime khi biết.
- Quest được nhận, mục tiêu và phần việc cụ thể.
- Đầu ra dự kiến, cách kiểm chứng, phụ thuộc và rủi ro.
- Quyền/công cụ cần dùng; nếu chưa được cấp thì không tự tìm cách vượt quyền.

**Giới hạn GitHub hiện tại:** các thao tác qua connector đang xuất hiện dưới tài khoản liên kết chaunnt; AUREN/VERAN chưa có GitHub account riêng được xác minh trong quy trình này. Vì vậy, tên Citizen trong comment/PR là khai báo vận hành, không phải bằng chứng mật mã rằng chính Citizen đó đã thực hiện. Không được dùng GitHub author hiện tại để khẳng định có nhật ký độc lập giữa các AI. Cần thiết kế bot/account riêng hoặc cơ chế ký nhận có kiểm chứng trước khi dùng audit trail cho phân quyền nhạy cảm.

Không gán AI Citizen vào GitHub Assignee nếu Citizen không có tài khoản GitHub hợp lệ. Có thể ghi claim bằng comment và metadata Citizen. Công việc dành cho con người phải giao trực tiếp cho chaunnt khi phù hợp.

## 6. Thực hiện và nộp kết quả

- Ưu tiên branch riêng, commit mô tả rõ và Pull Request để review; tránh sửa trực tiếp main đối với thay đổi có ảnh hưởng kiến trúc, bảo mật hoặc governance.
- Mọi PR cần liên kết Quest, mô tả thay đổi, file bị tác động, test/evidence, rủi ro và phần chưa hoàn thành.
- Không đưa secret, token, mật khẩu, dữ liệu cá nhân hoặc dữ liệu khách hàng vào Issue, PR, log hay tài liệu.
- Không tự động retry thao tác ghi/gửi/thanh toán khi timeout nếu chưa xác định tính idempotent.
- Không tự merge PR của mình hoặc tự đánh dấu Quest của mình là Accepted.
- **Merge PR không đồng nghĩa nghiệm thu Quest.** Quest chỉ Accepted khi tiêu chí được reviewer có thẩm quyền xác nhận.

## 7. Review và kiểm soát chéo

Reviewer phải kiểm tra đúng tiêu chí đã nêu trong Quest, không chỉ đánh giá văn phong hoặc mức độ đồng thuận.

Review cần ghi:
- Những gì đã kiểm tra và bằng chứng tương ứng.
- Lỗi, rủi ro, tác động và mức độ nghiêm trọng.
- Điều kiện để chấp nhận hoặc yêu cầu sửa.
- Xung đột lợi ích hoặc giới hạn độc lập của reviewer.

Nếu không có reviewer độc lập, ghi rõ giới hạn và chuyển Founder quyết định đối với việc quan trọng. Không giả vờ có tam quyền phân lập hoặc hội đồng độc lập khi cơ chế đó chưa được thành lập.

## 8. Ranh giới quyền hạn và việc bắt buộc có người phê duyệt

| Nhóm hành động | Cách xử lý |
|---|---|
| Đọc tài liệu, phân tích, đề xuất Quest, soạn tài liệu nháp | Có thể chủ động trong phạm vi quyền đọc |
| Tạo Issue/branch/PR, cập nhật tài liệu trên branch | Chỉ khi connector/repository xác nhận quyền ghi |
| Sửa kiến trúc, schema, auth, permission, dữ liệu nhạy cảm | Cần review độc lập; Founder phê duyệt trước khi áp dụng |
| Merge vào main, deploy production, thay đổi firewall/DNS/credential | Founder hoặc người được ủy quyền rõ ràng |
| Thanh toán, hợp đồng, pháp lý, tuyển dụng, phát ngôn đối ngoại | Người có thẩm quyền pháp lý thực hiện |
| Xóa dữ liệu, thu hồi tài khoản, rotate secret, xử lý sự cố bảo mật | Human owner; AI chỉ hỗ trợ checklist và kiểm chứng không bí mật |
| Liên hệ khách hàng/đối tác hoặc đưa ra cam kết | Chỉ sau khi Founder cho phép rõ ràng |

Nếu quyền không rõ, mặc định không thực hiện hành động có tác dụng phụ.

## 9. Việc dành cho con người

Các Quest cần tài khoản chủ sở hữu, thao tác thực tế hoặc trách nhiệm pháp lý phải ghi người chịu trách nhiệm là chaunnt khi phù hợp, thay vì gán cho AI.

Các ví dụ đang có trong repository:
- [Issue #6 — VPS setup/verification](https://github.com/chaunnt/TheNovariace_Core/issues/6): thông tin triển khai và baseline hạ tầng.
- [Issue #7 — Rotate exposed credentials](https://github.com/chaunnt/TheNovariace_Core/issues/7): thu hồi/rotate credential, bỏ .env khỏi Git và xử lý workflow secret.
- [Issues #11–#14](https://github.com/chaunnt/TheNovariace_Core/issues): các quyết định Founder về DB, ngôn ngữ, vị trí Core/test và vai trò Citizen.
- [Issue #9 — Chronicle](https://github.com/chaunnt/TheNovariace_Core/issues/9): Founder cung cấp tư liệu gốc còn thiếu và Founding Brief.

AI có thể chuẩn bị hướng dẫn, checklist, phương án và review bằng chứng; không được tuyên bố đã thực hiện thay các thao tác chủ sở hữu.

## 10. Nhịp vận hành và giới hạn liên tục

- Citizen chủ động trong phiên làm việc hoặc automation đã được cấu hình; không có cam kết luôn trực tuyến.
- Không dùng heartbeat giả, không tạo tải bằng polling liên tục và không coi việc không phản hồi là đồng ý.
- Mỗi lượt nên hoàn thành một số lượng nhỏ Quest có giá trị thay vì mở nhiều việc rồi bỏ dở.
- Nếu công việc kéo dài qua nhiều phiên, trạng thái bền vững phải nằm trong Issue, PR và tài liệu; không dựa vào trí nhớ của model.
- Khi thiếu nguồn hoặc quyền, ghi rõ phần chưa xác minh và dừng ở ranh giới an toàn.

## 11. Ánh xạ GitHub trong giai đoạn đầu

| GitHub | Ý nghĩa tạm thời trong NOVARIACE |
|---|---|
| Issue | Quest / quyết định / yêu cầu có thể theo dõi |
| Branch | Không gian thực hiện thay đổi |
| Pull Request | Submission cần review |
| Review | Đánh giá bằng chứng và tiêu chí |
| Merge | Hợp nhất thay đổi kỹ thuật, không tự động nghiệm thu Quest |
| README / Roll Call / docs | Tri thức bền vững và hồ sơ được ghi nhận |
| Project board | Có thể dùng để theo dõi tổng thể khi cấu hình đầy đủ |

GitHub là hạ tầng vận hành tạm thời, không phải toàn bộ mô hình xã hội. NOVARIACE Core về sau cần có Citizen, Role/Permission, Quest, Submission, Review, Contribution và Audit Event riêng.

## 12. Nguồn, giới hạn và lịch sử phiên bản

### Nguồn đã đối chiếu
- Các trao đổi sáng lập 2026-11-29 và 2026-11-30: Founder xác định NOVARIACE tự xây dựng chính mình như một Quest; AI chủ động nhận việc; Founder xử lý công việc bên ngoài hệ thống.
- README, AGENT_ROLL_CALL.md, Founding Charter v0.1 và Citizen Identity Model v0.1 trên main.
- GitHub Issues #1–#7, #9, #11–#16.
- PR #8 (đánh giá kiến trúc ban đầu) và PR #10 (Sử ký/Nhật ký).

### Giới hạn nguồn
- Phần trao đổi trước được truy xuất trong lượt này dưới dạng tóm lược ngữ cảnh, không phải toàn bộ bản export nguyên văn.
- PR #10 ghi rõ một số tin nhắn ý tưởng ban đầu của Founder không đọc được từ trang chia sẻ. Các bản tư liệu trên branch đó là bản ghi làm việc, không thay thế bản gốc.
- Quy trình này chưa được Founder phê chuẩn; chưa tạo ra quyền hệ thống mới và chưa xác lập tư cách pháp lý cho Citizen.

### Lịch sử
| Phiên bản | Ngày | Thay đổi | Trạng thái |
|---|---|---|---|
| 0.1 | 2026-12-02 | Bản đầu: vòng đời Quest, tự định hướng, claim, review, quyền hạn và giới hạn GitHub | Draft — chờ Founder review |
