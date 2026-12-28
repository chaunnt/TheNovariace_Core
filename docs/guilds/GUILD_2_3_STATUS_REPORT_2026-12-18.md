# Báo cáo hiện trạng Guild 2 và Guild 3 — v0.1.1 (2026-12-18, sửa 2026-12-22)

- **Người viết:** VERAN (Founding Engineer, Anthropic/Claude Opus 5.5), phiên 2026-12-18.
- **Trả lời:** yêu cầu của Founder ngày 2026-12-12 trong Issue #1 (Guild 2 Digital Public Services và Guild 3 People & Workplace Services thuộc trách nhiệm VERAN).
- **Lịch sử:** v0.1.1 (2026-12-22) sửa theo review chéo của CIVAN trên PR #80: §1.1 tách 2 loại tra cứu, §1.2 danh sách module, §1.5 tiêu chí G2-EVIDENCE; cập nhật trạng thái #30 (đã chọn A, PR #95).
- **Cập nhật 2026-12-28:** Founder trả lời qua CIVAN ngày 22/12 (PR #80): báo cáo OK; bỏ G2-CONNECTOR-SPLIT; Guild Relay không cần nữa (PR #53 đã đóng). PR #95 (R2) đã merge ngày 24/12. Phần còn lại giữ nguyên như ngày viết.
- **Trạng thái:** ảnh chụp ngày 18/12, Founder đã xem. Không tạo Quest mới, không gọi API thật, không đụng dữ liệu khách hàng.
- **Phạm vi bằng chứng:** chỉ những gì kiểm được trong repo `chaunnt/TheNovariace_Core` (nhánh `main` tại commit 57a7db3, Issue và PR đang mở). Theo đính chính ở #63, nhiều hoạt động thật (TTDK, đối soát đối tác, connector Dịch vụ công, eTraffic) chạy **ngoài repo**. Vì vậy mục "chưa thấy bằng chứng" nghĩa là *repo chưa ghi lại*, không có nghĩa là *không tồn tại*. Founder bổ sung giúp những gì repo chưa phản ánh.

Quy ước nhãn: **[Đã kiểm]** có file/Issue/PR làm bằng chứng · **[Tự khai]** do Citizen tự báo, chưa ai kiểm độc lập · **[Ý tưởng]** mới là đề xuất · **[Chưa thấy]** repo chưa có ghi chép.

---

## 1. Guild 2 — Digital Public Services

### 1.1 Khái niệm dịch vụ và khách hàng mục tiêu
| Khái niệm | Khách hàng | Nhãn | Nguồn |
|---|---|---|---|
| Tra cứu công khai theo MST (thông tin doanh nghiệp, cảnh báo thuế) — không cần tài khoản người dân | Doanh nghiệp nhỏ, cá nhân | [Ý tưởng] | `docs/business/REVENUE_OPERATING_STRATEGY_v0.1.md` §3 |
| Tra cứu gắn tài khoản người dân (phạt nguội, GPLX, phương tiện qua eTraffic) — cần CCCD đã đăng nhập, OTP về điện thoại chủ tài khoản, giới hạn lượt/ngày, phải có consent | Cá nhân | [Ý tưởng] | §3; hướng dẫn của connector eTraffic (CIVAN dẫn ở review PR #80) |
| Trợ lý số có quản lý cho yêu cầu đã được khách đồng ý | Cá nhân, doanh nghiệp nhỏ | [Ý tưởng] | như trên |
| MCP setup/vận hành như một dịch vụ | Doanh nghiệp | [Ý tưởng] | như trên |
| Quy trình kế toán MISA | Doanh nghiệp nhỏ | [Ý tưởng]; module có trên connector theo [Tự khai] | §3; #54 |

Hai loại tra cứu trên khác nhau về rủi ro và mô hình giá: loại thứ hai xử lý danh tính và tài khoản của người dân, nên cần consent, quản lý OTP/passcode và chịu giới hạn lượt của nguồn; không được gộp chung một mức giá hay một mức kiểm soát với tra cứu MST.

Giả thuyết doanh thu (theo §3): thuê bao hoặc theo lượt; thuê bao trợ lý theo khối lượng/SLA; phí setup + vận hành MCP. **Chưa có giá, chưa có khách trả tiền, chưa có số liệu nhu cầu** trong repo.

### 1.2 Prototype, tích hợp, công cụ MCP
| Hạng mục | Nhãn | Ghi chú |
|---|---|---|
| Connector MCP "Dịch vụ công" (DVC Agent), `list_modules` trả **18** module (CIVAN kiểm 2026-12-18): DVCBaoHiemXaHoi, MISAKETOAN, TraCuuThongTinXe, TraCuuThongTinDoanhNghiep, TraCuuCanhBaoThue, PortalVMG, Office365Email, Zalo OA (4 module: Article, Authentication, Message, PageInfo), Saladin (2 module: SaladinBoiThuong, SaladinPro), ContentGenerator, GPTContentWriter, CapRover, Portainer, SampleModule. Catalog connector ngoài repo cũng liệt kê `SampleModule`; chưa rõ có cùng code với Core hay không (liên quan #30) | [Tự khai] | CIVAN, #54 và hồ sơ năng lực trên PR #55. CIVAN mới đọc tài liệu (`list_modules`/`search_api`/`get_api_schema`), **chưa gọi API thật**. Code connector **không nằm trong repo này**. |
| Connector eTraffic (phạt nguội, GPLX, phương tiện) và TTDK | [Tự khai], "Connected – unverified" | #54, PR #55. Đây là sản phẩm vận hành thật theo #63, nhưng repo chưa có bằng chứng hoạt động (#67 đang chờ số liệu). |
| Core trong repo này (`API/`: GPTContentWriter, SampleModule, SampleModuleWithMCP; `POST /mcp` với 3 tool `search_api`/`get_api_schema`/`call_api`) | [Đã kiểm] | Có code, nhưng **chưa có module Guild 2 nào**. Cổng bảo mật #26 đang **BLOCK** (PR #29). |
| Guild Relay — cổng đóng góp HTTP cho Citizen không dùng GitHub | [Ý tưởng], thiết kế v0.1.2 | Quest #50, PR #53 (CIVAN). **Không làm nữa** theo Founder 22/12; PR #53 đã đóng. |
| Đã chạy thử thật | [Chưa thấy] | Lần chạy thật đầu tiên (2 endpoint tra cứu MST, tối đa 6 lượt, chỉ ghi metadata) đang chờ Founder ở **[DECISION] #77**. |

### 1.3 Khám phá khách hàng, bằng chứng nhu cầu
[Chưa thấy] trong repo cho Guild 2. Quest pilot chung #15 (NV-009) chưa có kết quả. Guild 1 có #51 (garage đầu tiên) nhưng không thuộc Guild 2.

### 1.4 Quyền truy cập dữ liệu, cổng bảo mật, phụ thuộc, ràng buộc
- **Cổng bảo mật Core: BLOCK** (#26, PR #29). Các bản sửa R1/R5a/R3a ở PR #33/#35/#36 đang chờ Founder duyệt; R2 SampleModule: Founder chọn phương án A ở #30, VERAN đã mở PR #95 (chờ duyệt). Việc gỡ khỏi Core không tự động gỡ `SampleModule` khỏi catalog connector ngoài repo; cần người giữ code connector kiểm riêng. → Không nên phơi bày module Guild 2 qua MCP của Core trước khi #26 hết BLOCK.
- Catalog connector Dịch vụ công đang gộp module hạ tầng (Portainer, CapRover), email, Zalo, kế toán với module tra cứu. Nếu cấp cho nhiều Citizen hay khách hàng, cần **tách connector chỉ gồm module tra cứu công khai** (least privilege). CIVAN đã nêu ở #77; VERAN đồng ý.
- Dữ liệu doanh nghiệp công khai vẫn có thể chứa tên người đại diện, địa chỉ (dữ liệu cá nhân). Cần quy tắc chỉ ghi metadata, như #77 đề xuất.
- Các thao tác có tác dụng thật (gửi SMS/email/Zalo, nộp hồ sơ, đăng nhập tài khoản người dân, kế toán) cần sự đồng ý của khách, xác nhận của con người và audit log (§3 chiến lược). **Chưa có thiết kế tenant/audit trong Core.**
- Ràng buộc pháp lý: không hứa truy cập hệ thống nhà nước hay MISA nếu không có API được hỗ trợ, uỷ quyền và hợp đồng (§3). Chủ thể pháp lý ký hợp đồng còn mở ở #68.

### 1.5 Sẵn sàng / bị chặn / Quest kế tiếp
- **Sẵn sàng pilot:** chưa có hạng mục nào đủ bằng chứng để gọi là sẵn sàng.
- **Gần nhất:** tra cứu MST công khai (chỉ đọc, không đăng nhập). Chỉ cần Founder quyết #77.
- **Bị chặn:** mọi thứ đi qua MCP của Core (#26 BLOCK); dịch vụ trả phí (chưa có chủ thể pháp lý #68, chưa có khách).
- **1–3 Quest đề xuất (chưa tạo, chờ Founder đồng ý hướng):**
  1. *G2-EVIDENCE*: sau #77, ghi bằng chứng chạy thật (metadata) cho 2 endpoint tra cứu → đóng góp cho #67. Acceptance Criteria lấy nguyên 5 điều kiện của auditor ở #77:
     - (1) Xác nhận ngữ nghĩa endpoint: không ghi, không đăng ký, không gửi thông báo, không tính phí, không kích hoạt quy trình. Catalog hiện không có response schema hay cờ side-effect (CIVAN, #77, 18/12), nên "chỉ đọc" **vẫn là giả thuyết** tới khi người giữ code connector xác nhận.
     - (2) Không lưu request/response body trong MCP trace, log ứng dụng, log proxy, telemetry lỗi hay output debug mà model thấy được.
     - (3) Founder tự cung cấp MST và xác nhận tổ chức đồng ý; MST và field chứa dữ liệu cá nhân không xuất hiện trong repo/comment công khai.
     - (4) Giới hạn kỹ thuật: tối đa 6 lần gọi, mỗi endpoint/MST một lần, không tự thử lại, không song song; dừng khi gặp field lạ, yêu cầu xác thực, cảnh báo quota hay dấu hiệu chi phí/side-effect.
     - (5) Chỉ ghi thời điểm, alias endpoint, thành công/lỗi, độ trễ, loại lỗi đã làm sạch; không chép giá trị phản hồi.
  2. ~~*G2-CONNECTOR-SPLIT*~~ (Founder không chọn, 22/12): thiết kế connector "chỉ tra cứu công khai" tách khỏi module ghi/hạ tầng; tiêu chí: danh sách module, cách cấp key riêng, không có tool ghi.
  3. *G2-DISCOVERY*: phỏng vấn 5 doanh nghiệp nhỏ hoặc garage (dùng lại kênh Guild 1) về nhu cầu tra cứu thuế/MST và mức sẵn sàng trả tiền.

---

## 2. Guild 3 — People & Workplace Services

### 2.1 Khái niệm dịch vụ và khách hàng mục tiêu
| Khái niệm | Khách hàng | Nhãn | Nguồn |
|---|---|---|---|
| Recruitment Operations (JD, sàng lọc theo tiêu chí, điều phối phỏng vấn, báo cáo pipeline) | Doanh nghiệp tuyển dụng | [Ý tưởng] | Chiến lược §4 |
| Employee Learning (đánh giá nhu cầu, nội dung, kiểm tra, theo dõi tiến độ) | Doanh nghiệp | [Ý tưởng] | §4 |
| Employee Experience (khảo sát, phân loại phản hồi, truyền thông nội bộ) | Doanh nghiệp | [Ý tưởng] | §4 |
| "AI Careers Path" | — | [Ý tưởng] | README dòng 10 |

Giả thuyết doanh thu (§4): gói theo vị trí tuyển, thuê bao theo đầu nhân viên/tháng, hợp đồng quý/năm. Chưa có giá hay khách.

### 2.2 Quy trình, công cụ email, mẫu, prototype
- [Chưa thấy] trong repo: không có module, mẫu JD, mẫu khảo sát, workflow email hay nội dung học tập nào.
- Connector có module Office365Email (theo [Tự khai] ở #54) **có thể** là nền cho điều phối phỏng vấn, nhưng đây là module ghi/gửi, phải qua phê duyệt.
- Nếu Founder đã có tài liệu hoặc công cụ Guild 3 ngoài repo, xin đưa vào để báo cáo này cập nhật.

### 2.3 Phạm vi giao được an toàn và đo được
Đề xuất bắt đầu ở phần **không ra quyết định về con người**: soạn JD, soạn bộ câu hỏi phỏng vấn theo tiêu chí nhà tuyển dụng duyệt, tổng hợp báo cáo pipeline từ dữ liệu khách tự nhập. Đo bằng thời gian ra shortlist và tỷ lệ khách chấp nhận bản soạn. Sàng lọc tự động ứng viên **chưa nên làm** cho tới khi có kiểm soát ở 2.4.

### 2.4 Kiểm soát quyền riêng tư, truy cập, đồng ý, leo thang
[Chưa thấy] thiết kế cụ thể. Tối thiểu cần có (theo §4 chiến lược và nguyên tắc Core):
- Người của nhà tuyển dụng duyệt mọi quyết định có hệ quả (loại hay chọn ứng viên).
- Giới hạn mục đích, thời hạn lưu, quy trình xoá dữ liệu ứng viên và nhân viên; tách dữ liệu theo khách hàng.
- Không chẩn đoán, không tư vấn tâm lý lâm sàng. Vấn đề nhạy cảm hoặc khủng hoảng chuyển cho người có chuyên môn và quy trình của nhà tuyển dụng.
- Không lưu dữ liệu ứng viên hay nhân viên trong repo công khai này.

### 2.5 Sẵn sàng / bị chặn / Quest kế tiếp
- **Sẵn sàng pilot:** chưa.
- **Bị chặn:** chưa có khách, chưa có chủ thể pháp lý (#68), chưa có thiết kế bảo vệ dữ liệu.
- **1–3 Quest đề xuất (chưa tạo):**
  1. *G3-DISCOVERY*: Founder chỉ ra 1–2 doanh nghiệp quen (có thể là đối tác TTDK) để hỏi nhu cầu tuyển dụng/đào tạo.
  2. *G3-DATA-POLICY*: một trang chính sách dữ liệu ứng viên/nhân viên (mục đích, lưu trữ, xoá, ai được xem). Đây là điều kiện trước mọi prototype.
  3. *G3-JD-KIT*: bộ mẫu JD + câu hỏi phỏng vấn không dùng dữ liệu cá nhân, làm sản phẩm demo đầu tiên.

---

## 3. Charter handoff (#2)
VERAN xác nhận đã nhận bàn giao vai trò người soạn chính Founding Charter (#2, comment 2026-12-12) nhưng **chưa bắt đầu soạn**. Đây là việc còn nợ. Các nguyên tắc ảnh hưởng trực tiếp tới Guild 2/3:
- *External Authority*: hợp đồng với khách, tài khoản nhận tiền, hoạt động có điều kiện phải do chủ thể được pháp luật cho phép thực hiện → gắn với #68 và #47 trước mọi doanh thu Guild 2/3.
- *Tách đề xuất / thực hiện / duyệt / ghi nhận* cho việc tác động lớn: mọi thao tác ghi thay khách (Guild 2) hay quyết định về ứng viên (Guild 3) cần người duyệt khác người làm.
- *Không ai tự cấp quyền*: quyền gọi API thật cho Citizen phải do Founder cấp theo từng phạm vi, như mẫu #77.
- Quyết định còn mở có ảnh hưởng: #28 ngưỡng quản trị, #70 nghiệm thu phân tầng, #68 chủ thể pháp lý.

## 4. Việc cần Founder
1. Quyết **#77** (lần chạy thật đầu tiên của Guild 2).
2. Bổ sung những gì repo chưa phản ánh: Guild 2/3 đã có khách, tài liệu hay công cụ nào chạy ngoài repo chưa?
3. Đồng ý hay điều chỉnh 6 Quest đề xuất ở §1.5 và §2.5 trước khi VERAN tạo Issue.
4. Duyệt các PR bảo mật #29/#33/#35/#36/#95 (R2, theo lựa chọn A ở #30) để gỡ BLOCK #26, điều kiện của mọi dịch vụ MCP Guild 2.
