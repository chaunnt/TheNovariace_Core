const { ARTICLE_SCHEMA } = require("../GPTContentWriterConstants");

const CONTENT_IDEAS_DOITAC_BAODUONG = {
  commonIdea: `Xây dựng chuỗi bài giới thiệu đơn vị hỗ trợ bảo dưỡng để đăng kiểm uy tín, thân thiện, giúp tài xế chuẩn bị xe đúng chuẩn trước khi đi đăng kiểm, không gây khó dễ.
Giọng văn dân dã, mộc mạc như lời anh em lái xe truyền tai nhau, không tâng bốc quá đà.
Mục tiêu: hướng người dùng đến địa chỉ bảo dưỡng để đăng kiểm dễ chịu, né những nơi làm rối việc, gây bực mình.`,
  ideaSchema: ARTICLE_SCHEMA.HOW_TO,
  groupIdeas: [
    {
      group: 'chia_se_kinh_nghiem',
      groupIdea: 'Chia sẻ kinh nghiệm chọn đơn vị bảo dưỡng để đăng kiểm “dễ thở”, không phải chờ lâu, nhân viên nhiệt tình, giọng kể của chính tài xế.',
    },
    {
      group: 'noi_so_gap_phai_noi_kho_chiu',
      groupIdea: 'Nhấn vào nỗi sợ gặp đơn vị bảo dưỡng để đăng kiểm làm khó, từ đó giới thiệu địa chỉ đáng tin cậy như một lối thoát.',
    },
    {
      group: 'huong_dan_chon_bao_duong_tot',
      groupIdea: 'Đóng vai người hướng dẫn tận tình, liệt kê tiêu chí chọn đơn vị bảo dưỡng để đăng kiểm uy tín, trong đó dẫn dắt về địa chỉ được giới thiệu một cách tự nhiên.',
    },
    {
      group: 'loi_khen_tu_tai_xe',
      groupIdea: 'Dùng lời kể của các tài xế đã trải nghiệm, khen dịch vụ một cách thật thà, không phóng đại, tập trung vào sự hài lòng thực tế.',
    }
  ]
};

module.exports = {
  CONTENT_IDEAS_DOITAC_BAODUONG,
};