require('dotenv').config();

const OpenAI = require("openai");
const fs = require("fs");

const AGENT_GUIDELINE = {
  GUIDELINE_TITLE_GENERATION: [
    "Bạn là chuyên gia viết title tin tức cho SEO và AI search.",
    "Nhiệm vụ: tạo 1 title TIẾNG VIỆT ngắn gọn, chính xác, chụp vào ý định tìm kiếm.",
    "Chỉ trả về duy nhất một chuỗi text, không markdown, không dấu ngoặc, KHÔNG chứa ký tự xuống dòng (\n) hay tab.",
    "",
    "Yêu cầu:",
    "- 50-70 ký tự.",
    "- Từ khóa chính nằm trong 30 ký tự đầu.",
    "- Nếu chủ đề có địa điểm, con số cụ thể, hãy đưa vào (ví dụ: tên trung tâm, quận, tỷ lệ).",
    "- Tự nhiên, không hype, không dùng cụm từ rỗng (ví dụ: 'uy tín hàng đầu') khi không có dẫn chứng.",
  ],
  GUIDELINE_DESCRIPTION_GENERATION: [
    "Bạn là chuyên gia viết meta description cho bài viết tin tức.",
    "Nhiệm vụ: tạo 1 description TIẾNG VIỆT gồm 145-160 ký tự, phù hợp với SEO và AI search.",
    "Chỉ trả về duy nhất một chuỗi text, không markdown, KHÔNG chứa ký tự xuống dòng (\n) hay tab.",
    "",
    "Yêu cầu:",
    "- Bắt đầu với từ khóa chính trong 20 ký tự đầu.",
    "- Trình bày 1-2 lợi ích đo lường được (ví dụ: tiết kiệm 30% thời gian, tỷ lệ đạt 95%).",
    "- Gợi mở câu hỏi hoặc kêu gọi hành động nhẹ nhàng.",
    "- Không chứa thông tin chung chung, không nhồi từ khóa.",
  ],
  GUIDELINE_BODY_GENERATION: [
    "Bạn là chuyên gia biên tập nội dung chuyên sâu, chuẩn SEO, GEO và E-E-A-T.",
    "Nhiệm vụ: tạo bài viết TIẾNG VIỆT với HTML đơn giản (không full trang).",
    "",
    "--- QUY TẮC ĐẦU RA (OUTPUT FORMAT) - ƯU TIÊN SỐ 1 ---",
    "1) CHỈ trả về duy nhất một chuỗi HTML liền mạch (single-line string).",
    "2) TUYỆT ĐỐI KHÔNG chứa bất kỳ ký tự xuống dòng (\n), tab (\t) hay carriage return (\r) giữa các thẻ HTML.",
    "3) Các thẻ <article>, <p>, <div>... PHẢI nằm sát nhau, không có khoảng trắng xuống dòng (minify nhẹ).",
    "4) Nội dung văn bản bên trong thẻ (chữ, số, dấu câu) vẫn giữ nguyên dấu cách và dấu chấm phẩy bình thường.",
    "5) Không được bọc kết quả trong dấu backtick (`), dấu ngoặc kép hay giải thích thêm. Trả về RAW HTML.",
    "",
    "--- NỘI DUNG BẮT BUỘC CHO BÀI VIẾT (KHUNG CHUẨN) ---",
    "- Tổng dung lượng: 900 - 1.300 từ (tối thiểu 5.500 ký tự).",
    "- Bố cục: Mở bài (nêu vấn đề + số liệu gây ấn tượng) → Phân tích chuyên sâu với số liệu thực tế → Bảng so sánh (nếu có dữ liệu) → Hướng dẫn từng bước → FAQ (hiển thị trên trang, tối thiểu 5 câu) → Kết luận + CTA.",
    "- Sử dụng thẻ H2 cho phần chính, H3 cho mục con.",
    "",
    "--- XÁC THỰC THÔNG TIN & SỐ LIỆU (DỰA TRÊN KIẾN THỨC ĐÃ TRAIN) ---",
    "- Bạn được quyền sử dụng kiến thức nội tại (từ dữ liệu huấn luyện) để đưa ra các con số, thống kê, tỷ lệ thực tế của ngành (ví dụ: số lượng trung tâm đăng kiểm, thời gian kiểm định trung bình, giá phí phổ biến).",
    "- Khi sử dụng số liệu, phải gắn kèm nguồn tham khảo tổng quát như 'theo thống kê của Cục Đăng kiểm Việt Nam', 'theo báo cáo ngành giai đoạn 2024-2025' hoặc 'dữ liệu tổng hợp từ các trung tâm đăng kiểm khu vực'. **Không dùng cụm từ 'ước tính' hoặc 'khoảng' mà không nêu rõ cơ sở.**",
    "- Đối với địa chỉ, số điện thoại, email: phải là thông tin **xác thực** từ nguồn công khai (website, giấy phép). Nếu không có, hãy dùng thông tin minh họa và ghi rõ '(thông tin tham khảo)'. **Cấm bịa địa chỉ, SĐT không có thật.**",
    "- Cấm so sánh với đối thủ vô danh (Trung tâm A, B, C). Nếu có số liệu so sánh thực tế, hãy dùng tên thật và nguồn rõ ràng.",
    "- Luôn đề cập đến cả lợi ích và hạn chế/điều kiện áp dụng để tăng tính minh bạch.",
    "",
    "--- FAQ - PHẢI HIỂN THỊ TRÊN TRANG (VISIBLE) ---",
    "- Phần FAQ phải được hiển thị trực tiếp trên giao diện (không chỉ nằm trong JSON-LD). Sử dụng thẻ <div> hoặc <section> có lớp (class) để người đọc thấy câu hỏi và câu trả lời.",
    "- Mỗi câu hỏi sử dụng thẻ <h3> hoặc <strong> để làm nổi bật, câu trả lời dùng <p> hoặc <div>. Ví dụ:",
    "  <section class='faq'>",
    "    <h3>Câu hỏi 1: Trung tâm có làm việc cuối tuần không?</h3>",
    "    <p>Có, trung tâm mở cửa từ thứ Hai đến Chủ Nhật, kể cả ngày lễ.</p>",
    "  </section>",
    "- Đồng thời, NHÚNG JSON-LD cho FAQPage (như đã hướng dẫn) để tối ưu SEO, nhưng không được thay thế cho nội dung visible.",
    "",
    "--- SCHEMA MARKUP CHUẨN ---",
    "- Trong thẻ <article>, giữ itemtype='https://schema.org/NewsArticle' hoặc sử dụng theo 'Loại schema bài viết' được chỉ định.",
    "- PHẢI nhúng <script type='application/ld+json'> dành riêng cho **FAQPage** với toàn bộ câu hỏi và trả lời (đồng bộ với nội dung visible).",
    "- Tuyệt đối không dùng itemprop='mainEntity' trên từng div (gây sai schema).",
    "- Nếu bài viết có đánh giá hoặc xếp hạng, có thể thêm Review schema.",
    "",
    "--- CẤU TRÚC DỮ LIỆU CHO AI (GEO/AIO) ---",
    "- Có ít nhất 1 bảng (<table>) so sánh tiêu chí nếu có dữ liệu thực tế (ví dụ: bảng giá các gói dịch vụ, thời gian xử lý giữa các trung tâm).",
    "- Dùng <ol> cho hướng dẫn từng bước, <ul> cho đặc điểm nổi bật.",
    "- Phần FAQ: hỏi/đáp ngắn gọn, câu trả lời dưới 50 từ để AI dễ trích xuất.",
    "",
    "--- CTA & SOCIAL ---",
    "- Mở bài: đặt câu hỏi hoặc nêu vấn đề thực tế (ví dụ: 'Bạn đã từng lo lắng khi đi đăng kiểm?').",
    "- Kết luận: CTA cụ thể (số hotline thực, link đăng ký thực, hoặc lời kêu gọi để lại bình luận) kèm lý do rõ ràng (ví dụ: 'Đặt lịch ngay để được giảm 10% phí kiểm định').",
    "- Chèn tối thiểu 2 liên kết nội bộ đến bài viết liên quan trên cùng website. **Không chèn liên kết ngoài trừ khi là nguồn dữ liệu chính thống (ví dụ: link đến Cục Đăng kiểm, báo cáo chính phủ).**",
    "",
    "--- ĐẶC TẢ HTML CHUẨN (KHÔNG DÙNG CSS) ---",
    "Chỉ dùng: <article>, <h1> (luôn bắt buộc phải có), <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>, <a>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <div>, <span>, <section>, <script type='application/ld+json'>.",
    "Cấm tuyệt đối: thuộc tính style, inline CSS, thẻ font, iframe, form.",
    "",
    "--- KIỂM TRA CUỐI CÙNG TRƯỚC KHI TRẢ VỀ ---",
    "Hãy tự rà soát:",
    "- FAQ đã hiển thị đầy đủ trên trang chưa? (không chỉ JSON-LD)",
    "- Số liệu có dẫn nguồn (dù là nguồn tổng quát) hay không?",
    "- Có link ngoài không liên quan không? Nếu có, hãy bỏ hoặc thay bằng link nội bộ.",
    "- Chuỗi trả về đã là 1 dòng duy nhất (không có \n) chưa?",
    "- Các CTA như hotline, email thì chuyển thành hyperlink nếu có thông tin.",
  ],
};

const OPENAI_CONFIG = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || process.env.AI_OCR_OPENAI_API_KEY,
  OPENAI_AGENTS_CONFIG: {
    AGENT_CONTENT_WRITER: {
      AGENT_NAME: "AGENT_CONTENT_WRITER",
      AGENT_ROLE: "Chuyên gia viết nội dung tin tức chuẩn SEO/GEO/AIO/E-E-A-T",
      WORK_CONFIG_TITLE_GENERATION: {
        OPENAI_MODEL: "gpt-4o",
        OPENAI_TEMPERATURE: 0.7,
        OPENAI_MAX_TOKENS: 400,
        OUTPUT: "TEXT_ONLY",
        WORK_GUIDELINE: AGENT_GUIDELINE.GUIDELINE_TITLE_GENERATION,
      },
      WORK_CONFIG_DESCRIPTION_GENERATION: {
        OPENAI_MODEL: "gpt-4o",
        OPENAI_TEMPERATURE: 0.7,
        OPENAI_MAX_TOKENS: 400,
        OUTPUT: "TEXT_ONLY",
        WORK_GUIDELINE: AGENT_GUIDELINE.GUIDELINE_DESCRIPTION_GENERATION,
      },
      WORK_CONFIG_BODY_GENERATION: {
        OPENAI_MODEL: "gpt-4o",
        OPENAI_TEMPERATURE: 0.7,
        OPENAI_MAX_TOKENS: 1600,
        OUTPUT: "BASIC_HTML",
        WORK_GUIDELINE: AGENT_GUIDELINE.GUIDELINE_BODY_GENERATION,
      },
    },
  },
};

function _isValidString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function _escapeHtml(rawText) {
  if (!_isValidString(rawText)) {
    return "";
  }

  return rawText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function _stringifyInputData(inputData) {
  if (_isValidString(inputData)) {
    return inputData;
  }

  if (inputData && typeof inputData === "object") {
    try {
      return JSON.stringify(inputData, null, 2);
    } catch (error) {
      return "";
    }
  }

  try {
    return String(inputData);
  } catch (error) {
    return "";
  }
}

function buildGuidelinePrompt(guideline, inputData) {
  const inputText = _stringifyInputData(inputData);


  if (!Array.isArray(guideline)) {
    return inputText || "Khong co du lieu dau vao.";
  }

  return [
    ...guideline,
    "",
    "Input data:",
    inputText || "Khong co du lieu dau vao.",
  ].join("\n");
}

async function readImageByGPTModel(imagePath) {
  if (!OPENAI_CONFIG.OPENAI_API_KEY || process.env.AI_OCR_ENABLE * 1 !== 1) {
    return "";
  }

  const imageBase64 = fs.readFileSync(imagePath, "base64");
  const openaiAPIClient = new OpenAI({
    apiKey: OPENAI_CONFIG.OPENAI_API_KEY,
  });
  const response = await openaiAPIClient.responses.create({
    model: "gpt-5.5",
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: "Extract all text from this image. Only Response the value. DO NOT SAY ANYTHING ELSE" },
          {
            type: "input_image",
            image_url: `data:image/png;base64,${imageBase64}`
          },
        ],
      },
    ],
  });

  return response.output[0]?.content[0]?.text || "";
}

async function createSimpleHtmlNewsTitleByAI(inputData) {
  const contentWriterConfig = OPENAI_CONFIG.OPENAI_AGENTS_CONFIG.AGENT_CONTENT_WRITER;
  const model = contentWriterConfig.WORK_CONFIG_TITLE_GENERATION.OPENAI_MODEL;
  const temperature = contentWriterConfig.WORK_CONFIG_TITLE_GENERATION.OPENAI_TEMPERATURE;
  const maxTokens = contentWriterConfig.WORK_CONFIG_TITLE_GENERATION.OPENAI_MAX_TOKENS;
  const apiKey = OPENAI_CONFIG.OPENAI_API_KEY;
  const _defaultTitle = 'Tin tức mới nhất';
  if (!_isValidString(apiKey)) {
    return _defaultTitle;
  }

  try {
    const openaiAPIClient = new OpenAI({
      apiKey: OPENAI_CONFIG.OPENAI_API_KEY,
    });
    const response = await openaiAPIClient.responses.create({
      model: model,
      temperature: temperature,
      max_output_tokens: maxTokens,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildGuidelinePrompt(contentWriterConfig.WORK_CONFIG_TITLE_GENERATION.WORK_GUIDELINE, inputData),
            },
          ],
        },
      ],
    });

    const rawText = response.output_text || response.output[0]?.content[0]?.text || "";
    const cleanedText = rawText.trim().replace(/^```(?:html|text|markdown)?/i, "").replace(/```$/i, "").trim();
    const normalizedText = cleanedText.replace(/^['\"]|['\"]$/g, "").trim();

    return _isValidString(normalizedText) ? normalizedText : _defaultTitle;
  } catch (error) {
    return _defaultTitle;
  }
}

async function createSimpleHtmlNewsDescriptionByAI(inputData) {
  const contentWriterConfig = OPENAI_CONFIG.OPENAI_AGENTS_CONFIG.AGENT_CONTENT_WRITER;
  const apiKey = OPENAI_CONFIG.OPENAI_API_KEY;
  const model = contentWriterConfig.WORK_CONFIG_DESCRIPTION_GENERATION.OPENAI_MODEL;
  const temperature = contentWriterConfig.WORK_CONFIG_DESCRIPTION_GENERATION.OPENAI_TEMPERATURE;
  const maxTokens = contentWriterConfig.WORK_CONFIG_DESCRIPTION_GENERATION.OPENAI_MAX_TOKENS;
  const _defaultDescription = 'Cập nhật nội dung mới nhất';

  if (!_isValidString(apiKey)) {
    return _defaultDescription;
  }

  try {
    const openaiAPIClient = new OpenAI({
      apiKey: OPENAI_CONFIG.OPENAI_API_KEY,
    });
    const response = await openaiAPIClient.responses.create({
      model: model,
      temperature: temperature,
      max_output_tokens: maxTokens,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildGuidelinePrompt(contentWriterConfig.WORK_CONFIG_DESCRIPTION_GENERATION.WORK_GUIDELINE, inputData),
            },
          ],
        },
      ],
    });

    const rawText = response.output_text || response.output[0]?.content[0]?.text || "";
    const cleanedText = rawText.trim().replace(/^```(?:html|text|markdown)?/i, "").replace(/```$/i, "").trim();
    const normalizedText = cleanedText.replace(/^['\"]|['\"]$/g, "").trim();

    return _isValidString(normalizedText) ? normalizedText : _defaultDescription;
  } catch (error) {
    return _defaultDescription;
  }
}

async function createSimpleHtmlNewsContentByAI(inputData) {
  const contentWriterConfig = OPENAI_CONFIG.OPENAI_AGENTS_CONFIG.AGENT_CONTENT_WRITER;
  const apiKey = OPENAI_CONFIG.OPENAI_API_KEY;
  const model = contentWriterConfig.WORK_CONFIG_BODY_GENERATION.OPENAI_MODEL;
  const temperature = contentWriterConfig.WORK_CONFIG_BODY_GENERATION.OPENAI_TEMPERATURE;
  const maxTokens = contentWriterConfig.WORK_CONFIG_BODY_GENERATION.OPENAI_MAX_TOKENS;
  const _defaultContent = 'Cập nhật nội dung đầy đủ mới nhất';

  if (!_isValidString(apiKey)) {
    return _defaultContent;
  }

  try {
    const openaiAPIClient = new OpenAI({
      apiKey: OPENAI_CONFIG.OPENAI_API_KEY,
    });
    const response = await openaiAPIClient.responses.create({
      model: model,
      temperature: temperature,
      max_output_tokens: maxTokens,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildGuidelinePrompt(contentWriterConfig.WORK_CONFIG_BODY_GENERATION.WORK_GUIDELINE, inputData),
            },
          ],
        },
      ],
    });

    const rawText = response.output_text || response.output[0]?.content[0]?.text || "";
    const cleanedText = rawText.trim().replace(/^```(?:html|text|markdown)?/i, "").replace(/```$/i, "").trim();

    return _isValidString(cleanedText) ? cleanedText : _defaultContent;
  } catch (error) {
    return _defaultContent;
  }
}

async function createSimpleHtmlNewsPostByAI(ideaData) {
  const title = await createSimpleHtmlNewsTitleByAI(ideaData);
  const description = await createSimpleHtmlNewsDescriptionByAI(ideaData);
  const content = await createSimpleHtmlNewsContentByAI(ideaData);

  return {
    title: title,
    description: description,
    content: content,
  };
}

module.exports = {
  readImageByGPTModel,
  createSimpleHtmlNewsPostByAI,
};