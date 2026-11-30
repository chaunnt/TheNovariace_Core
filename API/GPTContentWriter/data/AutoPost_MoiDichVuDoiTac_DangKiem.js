const { ARTICLE_SCHEMA } = require("../GPTContentWriterConstants");

const CONTENT_IDEAS_DOITAC_DANGKIEM = {
  commonIdea: `Xây dựng chuỗi bài giới thiệu trung tâm đăng kiểm uy tín, thân thiện, giúp tài xế tiết kiệm thời gian, không gây khó dễ. 
Giọng văn dân dã, mộc mạc như lời anh em lái xe truyền tai nhau, không tâng bốc quá đà. 
Mục tiêu: hướng người dùng đến địa chỉ đăng kiểm dễ chịu, né những nơi hay làm khó, gây bực mình.
Đặc biệt lưu ý: 
- không được giảm giá, không được so sánh giá với nơi khác vì đây là giá chung toàn quốc
- không được nêu tên cơ quan nhà nước như Cục Đăng Kiểm Việt Nam hay Cục Đường Bộ hay Cục Cảnh Sát Giao Thông`,
  ideaSchema: ARTICLE_SCHEMA.AUTOMOTIVE_BUSINESS,
  groupIdeas: [
    {
      group: "chia_se_kinh_nghiem",
      groupIdea: "Chia sẻ kinh nghiệm chọn trung tâm đăng kiểm 'dễ thở', không phải chờ lâu, nhân viên nhiệt tình, giọng kể của chính tài xế.",
    },
    {
      group: "noi_so_gap_phai_noi_kho_chiu",
      groupIdea: "Nhấn vào nỗi sợ gặp trung tâm hay soi mói, gây khó dễ, từ đó giới thiệu địa chỉ đáng tin cậy như một lối thoát.",
    },
    {
      group: "huong_dan_chon_dang_kiem_tot",
      groupIdea: "Đóng vai người hướng dẫn tận tình, liệt kê tiêu chí chọn trung tâm uy tín, trong đó dẫn dắt về trung tâm được giới thiệu một cách tự nhiên.",
    },
    {
      group: "loi_khen_tu_tai_xe",
      groupIdea: "Dùng lời kể của các tài xế đã trải nghiệm, khen dịch vụ một cách thật thà, không phóng đại, tập trung vào sự hài lòng thực tế.",
    }
  ],
};

module.exports = {
  CONTENT_IDEAS_DOITAC_DANGKIEM,
};