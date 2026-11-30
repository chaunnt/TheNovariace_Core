const { ARTICLE_SCHEMA } = require("../GPTContentWriterConstants");

const CONTENT_IDEAS_TOOL_SALADINXTRA = {
  commonIdea: `Xây dựng chuỗi bài giới thiệu các công cụ hỗ trợ người dùng trong lĩnh vực xe cộ, với phong cách gần gũi, dễ hiểu và thực tế. 
Giọng văn tự nhiên như lời một người đã từng cần tìm giải pháp nhanh chóng khi xử lý các vấn đề liên quan đến xe. 
Mục tiêu: giúp người đọc nhận ra các công cụ này.`,
  ideaSchema: ARTICLE_SCHEMA.SOFTWARE_APPLICATION,
  groupIdeas: [
    {
      group: "tra_cuu_va_dinh_gia_xe",
      groupIdea: "Tập trung vào những công cụ giúp người dùng tra cứu, định giá và so sánh giá xe một cách nhanh chóng và rõ ràng.",
      referUrl: 'https://xtra.saladin.vn/dinh-gia-xe/'
    },
    {
      group: "cong_cu_tra_cuu_phat_nguoi",
      groupIdea: "Nhấn vào các công cụ hỗ trợ kiểm tra phạt nguội, tìm trạm sạc và tìm garage bảo lãnh bảo hiểm xe để người dùng giải quyết vấn đề một cách thuận tiện.",
      referUrl: 'https://xtra.saladin.vn/dinh-gia-xe/phat-nguoi'
    },
    {
      group: "cong_cu_tim_tram_sac",
      groupIdea: "Nhấn vào các công cụ hỗ trợ kiểm tra phạt nguội, tìm trạm sạc và tìm garage bảo lãnh bảo hiểm xe để người dùng giải quyết vấn đề một cách thuận tiện.",
      referUrl: 'https://xtra.saladin.vn/dinh-gia-xe/tram-sac-xe-dien'
    },
    {
      group: "cong_cu_tim_garage_bao_lanh_bao_hiem",
      groupIdea: `
      1. Guideline Prompt tổng quát cho tính năng Tìm gara
textBạn là chuyên gia nội dung bảo hiểm xe ô tô tại Việt Nam, viết bài chuyên nghiệp, dễ hiểu, trung thực và hướng đến người dùng thực tế.

Thông tin sản phẩm cần viết:
- Tên tính năng: Mạng lưới bảo lãnh toàn quốc - Tìm đúng gara, an tâm sửa xe (Saladin)
- Mục đích: Giúp người dùng tìm gara gần nhất và kiểm tra doanh nghiệp bảo hiểm đang liên kết trước khi đưa xe đến sửa.
- Tính năng chính:
  + Tìm gara theo vị trí hiện tại hoặc chọn trên bản đồ / nhập địa chỉ.
  + Vị trí chỉ dùng để tính khoảng cách, không lưu lại.
  + Lọc theo: Doanh nghiệp bảo hiểm, Tỉnh/thành phố, Tên gara.
  + Hiển thị danh sách gara toàn quốc (hơn 7.500 gara), kèm địa chỉ, số điện thoại (nếu có), hãng bảo hiểm liên kết và nút “Chỉ đường” / “Gọi gara”.
  + Người dùng có thể kiểm tra gara có được bảo lãnh bởi hãng bảo hiểm của mình trước khi sửa chữa.
- Lưu ý quan trọng: Danh sách liên kết có thể thay đổi theo doanh nghiệp bảo hiểm và quyền lợi trong hợp đồng. Nên xác nhận trước khi sửa chữa.
- Hotline hỗ trợ: 1900 638 454.

Yêu cầu chung khi viết:
- Giọng văn tự nhiên, gần gũi, không quá salesy.
- Nhấn mạnh lợi ích thực tế: tránh sửa xe rồi mới biết gara không được bảo lãnh, tiết kiệm thời gian, an tâm hơn khi gặp sự cố.
- Không bịa số liệu cụ thể về số lượng gara hoặc danh sách hãng bảo hiểm nếu không cần thiết.
- Kết thúc bài nên có CTA nhẹ nhàng dẫn về trang tìm gara hoặc hotline.

2. Các mẫu prompt định hướng theo kiểu bài
A. Kiểu Giới thiệu tính năng
textViết bài giới thiệu tính năng “Mạng lưới bảo lãnh toàn quốc - Tìm đúng gara” của Saladin theo phong cách dễ hiểu, dành cho chủ xe mới.

Cấu trúc gợi ý:
1. Mở đầu: Nỗi lo khi xe bị sự cố (không biết gara nào được bảo lãnh, sợ bị từ chối bồi thường…).
2. Giới thiệu giải pháp: Công cụ tìm gara của Saladin.
3. Cách sử dụng ngắn gọn (dùng vị trí hiện tại / nhập địa chỉ → lọc theo hãng bảo hiểm → xem danh sách).
4. Lợi ích nổi bật: Kiểm tra trước khi đưa xe đến, mạng lưới toàn quốc, vị trí không bị lưu lại.
5. Kết: Khuyến khích dùng thử khi cần hoặc để chuẩn bị sẵn.

Giọng văn thân thiện, giải thích rõ ràng.
B. Kiểu Review / Đánh giá trải nghiệm
textViết bài review trải nghiệm sử dụng công cụ tìm gara bảo lãnh của Saladin theo góc nhìn người dùng thực tế.

Cấu trúc:
- Mở: Lý do mình thử tìm gara trên Saladin.
- Quá trình trải nghiệm (chọn vị trí, lọc theo hãng bảo hiểm, xem danh sách gara, kiểm tra thông tin liên kết).
- Điểm cộng: Mạng lưới rộng, lọc theo hãng bảo hiểm tiện lợi, có chỉ đường và số điện thoại, vị trí không bị lưu.
- Điểm cần lưu ý: Một số gara chưa có số điện thoại, danh sách có thể thay đổi theo hợp đồng, nên xác nhận lại trước khi sửa.
- Kết luận: Ai nên dùng công cụ này? (người mới mua bảo hiểm, người hay đi xa, người muốn chủ động khi gặp sự cố…).

Giọng văn chân thực, cân bằng.
C. Kiểu Chia sẻ kinh nghiệm / Hướng dẫn sử dụng
textViết bài chia sẻ “Cách tìm đúng gara được bảo lãnh chỉ trong vài phút khi xe gặp sự cố”.

Nội dung cần có:
- Hướng dẫn từng bước sử dụng công cụ tìm gara của Saladin.
- Giải thích tại sao nên kiểm tra gara trước khi đưa xe đến.
- Cách lọc theo doanh nghiệp bảo hiểm và tỉnh thành.
- Mẹo sử dụng hiệu quả (kết hợp với hotline 1900 638 454 nếu cần hỗ trợ thêm).
- Lưu ý quan trọng: Danh sách liên kết có thể thay đổi, nên xác nhận trước khi sửa chữa.

Giọng văn như đang chia sẻ kinh nghiệm với bạn bè.
D. Kiểu So sánh / Tại sao nên dùng
textViết bài phân tích “Tại sao nên dùng công cụ tìm gara của Saladin thay vì tự tìm hoặc hỏi đại lý?”.

So sánh theo các tiêu chí:
- Tốc độ tìm kiếm
- Khả năng kiểm tra gara có được bảo lãnh hay không
- Phạm vi mạng lưới (toàn quốc)
- Tính chủ động và minh bạch
- Bảo mật vị trí người dùng

Kết luận khách quan.`,
      referUrl: 'https://xtra.saladin.vn/dinh-gia-xe/gara-bao-lanh'
    },
    {
      group: "tu_van_va_bao_gia_bao_hiem",
      groupIdea: `
1. Guideline tổng quát (dùng làm nền tảng)
Bạn là chuyên gia nội dung bảo hiểm xe ô tô tại Việt Nam, viết bài chuyên nghiệp, dễ hiểu, trung thực và hướng đến người dùng thực tế.

Thông tin sản phẩm cần viết:
- Tên công cụ: Báo giá bảo hiểm vật chất xe tức thì của Saladin (xtra.saladin.vn)
- Tính năng chính:
  + Chọn hãng xe, dòng xe, năm sản xuất, mục đích sử dụng, tỉnh/thành phố để nhận báo phí ngay.
  + So sánh phí từ nhiều doanh nghiệp bảo hiểm đối tác cùng lúc.
  + Không cần cung cấp email hoặc số điện thoại để xem báo giá.
  + Cấp hợp đồng điện tử ngay sau khi thanh toán (trong khoảng 60 giây).
  + Duyệt tự động online.
  + Hỗ trợ trả góp 0% qua thẻ tín dụng.
  + Có thể hủy bất kỳ lúc nào (có áp dụng phí hủy).
  + Quyền lợi mở rộng: Thủy kích, Thay thế không tính khấu hao, Lựa chọn cơ sở sửa chữa, Mất cắp bộ phận.
- Điểm khác biệt: Minh bạch, nhanh, không bắt buộc để lại thông tin cá nhân khi chỉ xem giá.

Yêu cầu chung khi viết:
- Giọng văn tự nhiên, gần gũi, không quá salesy.
- Nhấn mạnh lợi ích thực tế cho người dùng (tiết kiệm thời gian, so sánh dễ dàng, minh bạch).
- Không bịa thông tin, không cam kết mức phí cụ thể (vì phí thay đổi theo từng xe).
- Kết thúc bài nên có CTA nhẹ nhàng dẫn về trang báo giá.

2. Các mẫu prompt định hướng theo kiểu bài, bạn hãy tự chọn ngẫu nhiên dựa vào ngày hiện tại của tháng. 
cách chọn là index = số ngày % 4 để chọn kiểu bài viết 
(0: Kiểu Giới thiệu công cụ, 1: Kiểu Review / Đánh giá trải nghiệm, 2: Kiểu Chia sẻ kinh nghiệm / Hướng dẫn sử dụng, 3: Kiểu So sánh / Tại sao nên dùng)
A. Kiểu Giới thiệu công cụ (Introduction)

Viết bài giới thiệu công cụ “Báo giá bảo hiểm vật chất xe tức thì” của Saladin theo phong cách dễ hiểu, dành cho người mới tìm hiểu bảo hiểm xe.

Cấu trúc gợi ý:
1. Mở đầu: Nỗi đau khi mua bảo hiểm xe truyền thống (phải gọi điện, chờ báo giá lâu, bị tư vấn viên gọi liên tục…).
2. Giới thiệu giải pháp: Công cụ báo giá online của Saladin.
3. Các bước sử dụng ngắn gọn (chọn xe → chọn mục đích → chọn tỉnh thành → xem phí).
4. Lợi ích nổi bật: So sánh nhiều hãng, không cần để lại thông tin, cấp hợp đồng điện tử nhanh.
5. Kết: Khuyến khích thử báo giá để tự mình kiểm chứng.

Giọng văn thân thiện, giải thích rõ ràng.

B. Kiểu Review / Đánh giá trải nghiệm
textViết bài review trải nghiệm sử dụng công cụ báo giá bảo hiểm vật chất xe của Saladin theo góc nhìn người dùng thực tế.

Cấu trúc:
- Mở: Lý do mình thử công cụ này.
- Quá trình trải nghiệm từng bước (chọn xe, chọn mục đích sử dụng, xem giá trị xe ước tính, xem phí bảo hiểm).
- Điểm cộng: Tốc độ, minh bạch, so sánh nhiều hãng, không bắt buộc để lại SĐT/email, cấp hợp đồng nhanh.
- Điểm cần lưu ý: Phí thực tế có thể thay đổi khi khai báo chi tiết hơn, quyền lợi mở rộng cần kiểm tra kỹ.
- Kết luận: Ai nên dùng công cụ này? (người muốn so sánh nhanh, người ngại bị gọi điện…).

Giọng văn chân thực, cân bằng ưu điểm - nhược điểm.

C. Kiểu Chia sẻ kinh nghiệm / Hướng dẫn sử dụng
textViết bài chia sẻ kinh nghiệm “Cách nhận báo giá bảo hiểm vật chất xe chỉ trong vài phút mà không bị làm phiền”.

Nội dung cần có:
- Hướng dẫn từng bước sử dụng công cụ Saladin (chi tiết nhưng dễ làm theo).
- Giải thích các lựa chọn quan trọng: Kinh doanh vận tải? Mục đích sử dụng? Tỉnh/thành phố?
- Các quyền lợi mở rộng nên cân nhắc (Thủy kích, không khấu hao, chọn garage, mất cắp bộ phận).
- Mẹo để báo giá chính xác hơn.
- Lợi ích khi mua online: Trả góp 0%, hợp đồng điện tử, hủy linh hoạt.

Giọng văn như đang kể chuyện chia sẻ với bạn bè.

D. Kiểu So sánh / Tại sao nên dùng
textViết bài phân tích “Tại sao nên dùng công cụ báo giá bảo hiểm xe của Saladin thay vì cách truyền thống?”.

So sánh rõ ràng theo các tiêu chí:
- Thời gian nhận báo giá
- Mức độ minh bạch
- Khả năng so sánh nhiều hãng
- Trải nghiệm người dùng (có bị làm phiền không)
- Quy trình cấp hợp đồng
- Tiện ích thanh toán (trả góp 0%)

Kết luận khách quan, không hạ thấp đối thủ một cách thái quá

`,
      referUrl: 'https://xtra.saladin.vn/dinh-gia-xe/bao-gia-bao-hiem'
    },
    {
      group: "ho_tro_hanh_trinh_cho_xe_dien",
      groupIdea: "Đưa ra các công cụ hỗ trợ lập kế hoạch hành trình cho xe điện, giúp người dùng chủ động hơn khi di chuyển.",
      referUrl: 'https://xtra.saladin.vn/dinh-gia-xe/lap-ke-hoach-hanh-trinh-xe-dien'
    }
  ]
};

module.exports = {
  CONTENT_IDEAS_TOOL_SALADINXTRA,
};