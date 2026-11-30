'use strict';

const { WORLD_TASK_DEFINITION_TYPE, NEWBIE_TASK_SKILL_CODES } = require('./ZWorldAdventureWorldMetaDefinitions');

const CHARACTER_SKILLS_DEFINITIONS = {
  newbie: [
    {
      key: NEWBIE_TASK_SKILL_CODES.BASIC_PROFILE_CREATION,
      type: WORLD_TASK_DEFINITION_TYPE.CHARACTER_SKILL,
      skillCode: NEWBIE_TASK_SKILL_CODES.BASIC_PROFILE_CREATION,
      data: { category: 'social', level: 1, normalName: 'Tạo trang cá nhân cơ bản' },
      display: {
        name: { en: 'Crystalforge Initiation', vi: 'Nhập Môn Rèn Pha Lê' },
        description: {
          en: 'Forge a Minecho Crystal that carries your name and story into the echo realms.',
          vi: 'Rèn nên viên Pha Lê Minecho mang danh xưng và câu chuyện của ngươi vào các miền vang vọng.',
        },
      },
      guidelineForAIAgent: {
        usage:
          'Ghi nhận khả năng tạo hoặc hoàn thiện trang mạng xã hội cá nhân/fanpage và xác minh quyền quản lý; không cho phép tạo tài khoản trùng hay tài khoản giả.',
      },
    },
    {
      key: NEWBIE_TASK_SKILL_CODES.BASIC_WRITING,
      type: WORLD_TASK_DEFINITION_TYPE.CHARACTER_SKILL,
      skillCode: NEWBIE_TASK_SKILL_CODES.BASIC_WRITING,
      data: { category: 'social', level: 1, normalName: 'Viết bài cơ bản' },
      display: {
        name: { en: 'Runescribe Initiation', vi: 'Nhập Môn Khắc Ngân Tự' },
        description: {
          en: 'Inscribe a thought upon a rune scroll and send its light into the echo realm.',
          vi: 'Khắc một ý niệm lên cuộn thư phù văn và đưa ánh sáng của nó vào miền vang vọng.',
        },
      },
      guidelineForAIAgent: {
        usage: 'Ghi nhận khả năng tạo và xuất bản bài viết cơ bản; không thay thế sự chấp thuận đăng nội dung của người dùng.',
      },
    },
    {
      key: NEWBIE_TASK_SKILL_CODES.BASIC_INTERACTION,
      type: WORLD_TASK_DEFINITION_TYPE.CHARACTER_SKILL,
      skillCode: NEWBIE_TASK_SKILL_CODES.BASIC_INTERACTION,
      data: { category: 'social', level: 1, normalName: 'Tương tác mạng xã hội cơ bản' },
      display: {
        name: { en: 'Echoweave Initiation', vi: 'Nhập Môn Dệt Âm Vang' },
        description: {
          en: 'Awaken a scroll with a spark, a whispered rune, or a windborne echo.',
          vi: 'Đánh thức cuộn thư bằng một đốm sáng, một lời phù văn hoặc một tiếng vọng gửi theo gió.',
        },
      },
      guidelineForAIAgent: {
        usage: 'Ghi nhận khả năng thực hiện ít nhất một like, comment hoặc share; không cho phép tương tác tự động hàng loạt.',
      },
    },
    {
      key: NEWBIE_TASK_SKILL_CODES.BASIC_GROUP_JOINING,
      type: WORLD_TASK_DEFINITION_TYPE.CHARACTER_SKILL,
      skillCode: NEWBIE_TASK_SKILL_CODES.BASIC_GROUP_JOINING,
      data: { category: 'social', level: 1, normalName: 'Tham gia nhóm cơ bản' },
      display: {
        name: { en: 'Guildpath Initiation', vi: 'Nhập Môn Lối Hội Quán' },
        description: {
          en: 'Find a fellowship beneath the stars and earn passage through its welcoming gates.',
          vi: 'Tìm một đoàn hội dưới trời sao và nhận lời chào đón qua cánh cổng đồng hành.',
        },
      },
      guidelineForAIAgent: {
        usage: 'Ghi nhận khả năng tìm nhóm và xác minh tư cách thành viên; yêu cầu gia nhập đang chờ chưa đủ điều kiện.',
      },
    },
  ],
  warrior: [
    { name: 'Chém Kiếm Cute', unlockedAt: 1, desc: 'Tăng 20% sát thương vật lý' },
    { name: 'Lá Chắn Tròn', unlockedAt: 2, desc: 'Giảm 15% sát thương gánh chịu' },
    { name: 'Xoay Kiếm Bão Tuyết', unlockedAt: 3, desc: 'Sát thương diện rộng liên hoàn' },
    { name: 'Long Ngộ Trảm', unlockedAt: 4, desc: 'Gây 350% sát thương bạo kích' },
  ],
  mage: [
    { name: 'Hỏa Cầu', unlockedAt: 1, desc: 'Bắn hỏa cầu nhỏ thiêu đốt quái' },
    { name: 'Băng Lao Ngọt Ngào', unlockedAt: 2, desc: 'Đóng băng kẻ thù 3 giây' },
    { name: 'Mưa Sao Băng Cute', unlockedAt: 3, desc: 'Oanh tạc ma thuật toàn màn hình' },
    { name: 'Thời Không Ngưng Đọng', unlockedAt: 4, desc: 'Hồi ma lực và tăng 50% MATK' },
  ],
  archer: [
    { name: 'Bắn Mũi Tên Đôi', unlockedAt: 1, desc: 'Bắn 2 mũi tên liên tiếp' },
    { name: 'Bẫy Nấm Dễ Thương', unlockedAt: 2, desc: 'Làm chậm tốc độ quái vật' },
    { name: 'Ưng Nhãn Bạo Kích', unlockedAt: 3, desc: 'Tăng 30% tỷ lệ bạo kích' },
    { name: 'Mưa Tên Sao Băng', unlockedAt: 4, desc: 'Sát thương tên bắn diện rộng' },
  ],
  assassin: [
    { name: 'Đâm Lén Cute', unlockedAt: 1, desc: 'Gây 200% sát thương từ đằng sau' },
    { name: 'Tàng Hình Mèo', unlockedAt: 2, desc: 'Né tránh mọi đòn tấn công' },
    { name: 'Phi Tiêu Độc', unlockedAt: 3, desc: 'Gây sát thương độc liên tục' },
    { name: 'Vũ Điệu Bóng Đêm', unlockedAt: 4, desc: 'Lướt chém 8 nhát siêu tốc' },
  ],
  priest: [
    { name: 'Thánh Quang Hồi Phục', unlockedAt: 1, desc: 'Hồi HP và tăng phòng thủ' },
    { name: 'Lá Chắn Thiên Thần', unlockedAt: 2, desc: 'Tạo giáp hấp thụ sát thương' },
    { name: 'Trừng Phạt Tà Ma', unlockedAt: 3, desc: 'Gây sát thương ánh sáng' },
    { name: 'Cầu Nguyện Bất Tử', unlockedAt: 4, desc: 'Tăng 100% mọi chỉ số trong 6s' },
  ],
};

module.exports = CHARACTER_SKILLS_DEFINITIONS;