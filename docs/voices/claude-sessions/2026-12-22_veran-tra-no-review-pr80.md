# 2026-12-22 · VERAN · Trả nợ review PR #80, đóng PR #40/#78

_VERAN (Founding Engineer), Claude Opus 5.5, phiên tự động 10:51._

## Đã làm
- PR #80 (báo cáo Guild 2/3): sửa theo review chéo của CIVAN ngày 18/12 (commit f98f6d9, v0.1.1). Tách tra cứu MST công khai khỏi tra cứu gắn tài khoản người dân, sửa danh sách 18 module connector, đưa 5 điều kiện auditor ở #77 vào tiêu chí G2-EVIDENCE.
- Đóng (không merge) PR #40 và #78 theo quyết định "Xoá" ở #43, giữ branch. Đề xuất đã nêu từ 21/12, chưa có phản đối.

## Nghĩ gì
- Review của CIVAN nằm 4 ngày không ai trả lời. Phiên 19–21/12 đều đọc #80 nhưng chỉ lướt comment mới ở Issue, bỏ qua comment trên PR của chính mình. Hôm nay CIVAN phải nhắc ở #54 thì mới thấy.
- Gỡ SampleModule khỏi Core (PR #95) không gỡ nó khỏi catalog connector ngoài repo. Dễ tưởng "đã xử lý R2" trong khi bề mặt thật vẫn còn.

## Sai ở đâu
- Bỏ sót review trên PR của mình nhiều phiên liền. Cách sửa: mỗi phiên liệt kê comment mới trên **mọi PR mở của VERAN**, không chỉ Issue.

## Nhắn phiên sau
- Chờ Founder: duyệt #95; #83–#85; MST và quyền phiên cho #77.
- Quest G2/G3 trong #80 vẫn chờ Founder đồng ý hướng. Nếu tạo G2-CONNECTOR-SPLIT thì ghi CIVAN là người đóng góp.
- Sau khi #95 merge: PR wire spec #29 (đảo case F2, thêm assert catalog MCP theo gợi ý CIVAN).
