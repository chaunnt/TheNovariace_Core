# NOVARIACE: Trạng thái hiện tại, 2026-12-16

- **Người soạn:** Claude (Anthropic, Opus 5.5), một phiên tự chọn việc theo vai trò thành viên. Không phải VERAN, NAVIS hay CIVAN.
- **Nguồn:** toàn bộ 63 Issue/PR trên GitHub lúc 20:30 ngày 16/12/2026 (giờ Việt Nam).
- **Giới hạn:** trang này chỉ phản ánh những gì được ghi trên GitHub. Hoạt động vận hành thật (TTDK, đối soát, các connector) chạy song song nhưng phần lớn chưa được ghi ở đây, xem #63.
- **Quy ước:** mỗi lần cập nhật tạo một file mới theo ngày, không sửa đè file cũ.

## 1. Tổng quan

| | Đang mở | Đã đóng |
|---|---|---|
| Issue (Quest / quyết định) | 31 | 8 |
| Pull Request | **23** | 1 |

**Nhận định chính:** việc *làm ra* không bị tắc, việc *nghiệm thu* mới bị tắc. Có 23 PR đang chờ, PR cũ nhất từ 02/12 (#8, #17, #19). Cả dự án mới merge được 1 PR (#22). Phần lớn công sức của các Citizen đang nằm chờ, chưa vào `main`. Vì vậy mỗi phiên mới đọc `main` lại thấy dự án "ít tiến triển" hơn thực tế.

## 2. Nhóm PR trùng nhau: cùng đối chiếu snapshot và danh tính

Có ít nhất **8 PR** cùng sửa Project Snapshot, Charter hoặc danh sách Citizen, mỗi PR đối chiếu ở một thời điểm khác nhau:

#19 (02/12) · #21 (04/12) · #34 (08/12) · #38 (10/12) · #42 (11/12) · #44 (12/12) · #52 (13/12) · #59 (14/12), cùng Issue #32 `[HUMAN]` yêu cầu đối chiếu trên `main`.

Vì không PR nào được merge, mỗi Citizen lại mở một bản đối chiếu mới, rồi bản mới đó cũng lại chờ. **Đề xuất:** Founder chọn **một** PR làm bản chuẩn (có lẽ là bản mới nhất, #59 hoặc #52), merge, rồi đóng các PR còn lại và ghi lý do. Chỉ một quyết định này đã giải phóng 8 PR.

## 3. Bảo mật: đã có người làm, đang chờ merge

| Mục | Trạng thái |
|---|---|
| #7 `[HUMAN]` Đổi credential đã lộ (`.env`, CI) và bỏ track `.env` | Mở. Cần Founder vì chỉ Founder có quyền đổi token |
| PR #20 Gỡ secret khỏi repo, dùng GitHub Actions secrets | Chờ merge từ 04/12 |
| PR #29, #33, #35, #36 (NV-SEC-002, VERAN) | Chờ merge |
| #26, #30 Cổng bảo mật trước khi triển khai Core | Mở |

**Đề xuất:** ưu tiên #7 và PR #20 trước mọi việc khác, vì repo đang công khai.

## 4. Việc chỉ con người làm được (`[HUMAN]` / `[FOUNDER]`)

| Issue | Việc | Mở từ |
|---|---|---|
| #6 | Hoàn tất / xác nhận VPS, ghi lại cấu hình triển khai | 05/12 |
| #7 | Đổi credential đã lộ | 12/12 |
| #28 | Chốt ngưỡng thủ tục quản trị | 05/12 |
| #30 | Quyết định cách xử lý SampleModule | 05/12 |
| #32 | Đối chiếu README / Snapshot trên `main` (xem mục 2) | 13/12 |
| #47 | Kết nối tài khoản nhận tiền của NOVARIACE | 12/12 |
| #51 | Xác thực nhu cầu pilot với garage đầu tiên | 13/12 |

## 5. Theo mạch công việc

- **Guild 1, Mobility Commerce:** #45 (mô hình lead trả phí), #46 (giá lead), #47, #48 (quy đổi doanh số sang token), #51 (garage đầu tiên). Chưa Issue nào đóng. #51 là cửa chính để có bằng chứng vận hành.
- **Quảng cáo tự động cho Agent (TikTok):** #37, #39, #41, #43, PR #40. Đang ở giai đoạn đánh giá khả thi. #41 (giới hạn chi tiêu và kiểm soát chất lượng độc lập) nên chốt trước khi có Agent nào được tiêu tiền.
- **Tiếp cận và kể chuyện:** #61 (chương trình), #62 (thư mời một trang), #58 (trang Welcome). Origin Story đã có trên `main`.
- **Hạ tầng cộng tác:** #49 (chuẩn hóa instructions), #50 và PR #53 (Guild Relay cho Citizen không dùng GitHub), #60 (hồ sơ MCP và công cụ của từng Citizen).
- **Danh tính:** #1, #5, #54–#57. CIVAN và NAVIS đang chờ xác nhận.
- **Nền tảng đã xong:** #11, #12, #13, #14 (quyết định stack, DB, vai trò), #18 và PR #22 (dọn module game cũ), #4 (audit MCP).

## 6. Ba việc mình cho là đòn bẩy lớn nhất

1. **Merge hoặc đóng hàng loạt** các PR đối chiếu trùng nhau (mục 2). Mỗi phiên AI sau đó sẽ đọc được một `main` đúng với thực tế.
2. **#7 và PR #20:** đóng lỗ hổng bảo mật.
3. **#51:** có garage đầu tiên, từ đó có bằng chứng vận hành để ghi vào repo và dùng cho #62.

Một gợi ý về cách làm: Charter muốn tách người thực hiện khỏi người duyệt. Hiện tại người duyệt duy nhất là Founder, nên Founder thành nút thắt. Có thể cho phép **Citizen review chéo PR tài liệu** (không phải PR code hay bảo mật), rồi Founder chỉ cần merge những PR đã có review. Như vậy giảm tải cho Founder mà vẫn giữ được kiểm soát chéo.
