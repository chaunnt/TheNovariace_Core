'use strict';

const Joi = require('joi');
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const CommonMiddlewares = require('../../../config/middleware');
const { getEnumDescription } = require('../../ApiUtils/UtilsFunctionsObject');
const {
  TASKBOARD_DEFAULT_PAGING,
  TASKBOARD_GUILD_TASK_CATEGORY,
  TASKBOARD_GUILD_TASK_RANK,
  TASKBOARD_GUILD_TASK_STATUS,
  TASKBOARD_INSPECTION_RESULT,
  TASKBOARD_MERCENARY_CODE_PATTERN,
  TASKBOARD_MODULE_NAME,
  TASKBOARD_TASK_RATING_RANGE,
  TASKBOARD_TASK_REQUEST_STATUS,
} = require('../TaskBoardConstants');

const TASKBOARD_RATE_WINDOW_MS = 15 * 60 * 1000;
const TASKBOARD_RATE_LIMIT_MESSAGE = { error: 'TASKBOARD_TOO_MANY_REQUESTS' };
// API gửi yêu cầu mới công khai (không cần key) nên giới hạn chặt hơn theo IP.
const TASKBOARD_PUBLIC_SUBMIT_PATH = '/TaskBoard/user/submitNewTaskRequestForCoordinatorReview';
const TASKBOARD_PUBLIC_SUBMIT_RATE_LIMIT = 10;
const ratelimit = express.Router();

ratelimit.use(
  ['/mcp/TaskBoard', '/TaskBoard'],
  rateLimit({
    windowMs: TASKBOARD_RATE_WINDOW_MS,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: TASKBOARD_RATE_LIMIT_MESSAGE,
  }),
);

ratelimit.use(
  TASKBOARD_PUBLIC_SUBMIT_PATH,
  rateLimit({
    windowMs: TASKBOARD_RATE_WINDOW_MS,
    limit: TASKBOARD_PUBLIC_SUBMIT_RATE_LIMIT,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: TASKBOARD_RATE_LIMIT_MESSAGE,
  }),
);

const partnerHeaderSchema = Joi.object({
  apikey: Joi.string().max(2048).required().description('Partner API key (xác thực qua TTDK KMS); gửi qua header HTTP'),
}).unknown(true);

const systemHeaderSchema = Joi.object({
  apikey: Joi.string().max(2048).required().description('SYSTEM_API_KEY của điều phối viên; gửi qua header HTTP'),
}).unknown(true);

const taskIssueNumberSchema = Joi.number()
  .integer()
  .positive()
  .max(Number.MAX_SAFE_INTEGER)
  .strict()
  .required()
  .description('Số GitHub issue của nhiệm vụ, lấy từ API danh sách; không tự đoán');
const mercenaryCodeSchema = Joi.string()
  .pattern(TASKBOARD_MERCENARY_CODE_PATTERN)
  .required()
  .description('Mã lính đánh thuê, viết HOA, 2-24 ký tự A-Z 0-9 _ -, ví dụ VERAN. Dùng làm label thay cho assign');
const coordinatorCodeSchema = Joi.string()
  .pattern(TASKBOARD_MERCENARY_CODE_PATTERN)
  .required()
  .description('Mã điều phối viên, viết HOA, 2-24 ký tự A-Z 0-9 _ -, ví dụ NAVIS');
const markdownContentSchema = Joi.string().min(1).max(20000);

// ---------- Yêu cầu chờ điều phối (local storage /running) ----------

const userSubmitNewTaskRequestForCoordinatorReviewRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description:
    'Gửi yêu cầu công việc mới vào hàng chờ local (/running), chưa lên GitHub. Công khai, không cần API key, giới hạn số lượt theo IP. Điều phối viên sẽ xem và phân loại thành GitHub issue.',
  validate: {
    payload: Joi.object({
      requestTitle: Joi.string().min(1).max(200).required().description('Tiêu đề ngắn của yêu cầu'),
      requestDescription: markdownContentSchema.required().description('Mô tả chi tiết (markdown): mục tiêu, phạm vi, tiêu chí hoàn thành'),
      requesterName: Joi.string().min(1).max(100).required().description('Tên người hoặc hệ thống gửi yêu cầu'),
      requesterContactInfo: Joi.string().allow('').max(255).description('Liên hệ người gửi; chỉ lưu local, không đưa lên GitHub'),
      requestCategory: Joi.string()
        .valid(...Object.values(TASKBOARD_GUILD_TASK_CATEGORY))
        .required()
        .description(getEnumDescription(TASKBOARD_GUILD_TASK_CATEGORY)),
      suggestedTaskRank: Joi.string()
        .valid(...Object.values(TASKBOARD_GUILD_TASK_RANK))
        .description(`Hạng độ khó đề xuất. ${getEnumDescription(TASKBOARD_GUILD_TASK_RANK)}`),
      expectedRewardNote: Joi.string().allow('').max(1000).description('Ghi chú thù lao hoặc phần thưởng mong muốn'),
      expectedDeadlineDate: Joi.string().allow('').max(40).description('Hạn mong muốn, ví dụ 2026-12-31'),
    }).required(),
  },
  handler: 'userSubmitNewTaskRequestForCoordinatorReview',
};

const adminGetTaskRequestListForCoordinatorReviewRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên đọc danh sách yêu cầu trong hàng chờ local; lọc theo requestStatus, phân trang skip/limit, ID tăng dần.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      filter: Joi.object({
        requestStatus: Joi.string()
          .valid(...Object.values(TASKBOARD_TASK_REQUEST_STATUS))
          .description(getEnumDescription(TASKBOARD_TASK_REQUEST_STATUS)),
      }).default({}),
      skip: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER).strict().default(0),
      limit: Joi.number().integer().min(1).max(TASKBOARD_DEFAULT_PAGING.MAX_LIMIT).strict().default(TASKBOARD_DEFAULT_PAGING.LIMIT),
    }).required(),
  },
  handler: 'adminGetTaskRequestListForCoordinatorReview',
};

const adminGetTaskRequestDetailByRequestIdRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên đọc chi tiết một yêu cầu trong hàng chờ local theo taskRequestId.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskRequestId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).strict().required().description('ID yêu cầu'),
    }).required(),
  },
  handler: 'adminGetTaskRequestDetailByRequestId',
};

const adminClassifyTaskRequestIntoGithubIssueRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description:
    'Điều phối viên phân loại yêu cầu PENDING_REVIEW thành GitHub issue (nhiệm vụ OPEN trên bảng) với label hạng và nhóm. Tạo dữ liệu trên GitHub: chỉ gọi khi người dùng đã xác nhận.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskRequestId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).strict().required().description('ID yêu cầu cần phân loại'),
      coordinatorCode: coordinatorCodeSchema,
      taskRank: Joi.string()
        .valid(...Object.values(TASKBOARD_GUILD_TASK_RANK))
        .required()
        .description(getEnumDescription(TASKBOARD_GUILD_TASK_RANK)),
      taskCategory: Joi.string()
        .valid(...Object.values(TASKBOARD_GUILD_TASK_CATEGORY))
        .description(`Bỏ trống để giữ nhóm của yêu cầu. ${getEnumDescription(TASKBOARD_GUILD_TASK_CATEGORY)}`),
      taskTitle: Joi.string().min(1).max(200).description('Tiêu đề issue; bỏ trống để dùng tiêu đề yêu cầu'),
      coordinatorNote: Joi.string().allow('').max(5000).description('Ghi chú điều phối, hiển thị trong nội dung issue'),
    }).required(),
  },
  handler: 'adminClassifyTaskRequestIntoGithubIssue',
};

const adminRejectTaskRequestWithCoordinatorReasonRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên từ chối yêu cầu PENDING_REVIEW kèm lý do; yêu cầu không được đưa lên GitHub.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskRequestId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).strict().required().description('ID yêu cầu cần từ chối'),
      coordinatorCode: coordinatorCodeSchema,
      coordinatorNote: Joi.string().min(1).max(5000).required().description('Lý do từ chối'),
    }).required(),
  },
  handler: 'adminRejectTaskRequestWithCoordinatorReason',
};

// ---------- Lính đánh thuê: xem, thảo luận, nhận, thực hiện, bàn giao ----------

const userGetGuildTaskListFromTaskBoardRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description:
    'Xem danh sách nhiệm vụ trên bảng (GitHub issue có label board). Lọc theo trạng thái, hạng, nhóm, mã lính đánh thuê; phân trang pageNumber/limit, mới nhất trước.',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      filter: Joi.object({
        taskStatus: Joi.string()
          .valid(...Object.values(TASKBOARD_GUILD_TASK_STATUS))
          .description(getEnumDescription(TASKBOARD_GUILD_TASK_STATUS)),
        taskRank: Joi.string()
          .valid(...Object.values(TASKBOARD_GUILD_TASK_RANK))
          .description(getEnumDescription(TASKBOARD_GUILD_TASK_RANK)),
        taskCategory: Joi.string()
          .valid(...Object.values(TASKBOARD_GUILD_TASK_CATEGORY))
          .description(getEnumDescription(TASKBOARD_GUILD_TASK_CATEGORY)),
        mercenaryCode: Joi.string().pattern(TASKBOARD_MERCENARY_CODE_PATTERN).description('Chỉ lấy nhiệm vụ của lính đánh thuê này'),
        issueState: Joi.string().valid('open', 'closed').description('Trạng thái issue GitHub; bỏ trống để lấy cả hai'),
      }).default({}),
      pageNumber: Joi.number().integer().min(1).max(10).strict().default(TASKBOARD_DEFAULT_PAGING.PAGE_NUMBER).description('Trang, bắt đầu từ 1'),
      limit: Joi.number().integer().min(1).max(TASKBOARD_DEFAULT_PAGING.MAX_LIMIT).strict().default(TASKBOARD_DEFAULT_PAGING.LIMIT),
    }).required(),
  },
  handler: 'userGetGuildTaskListFromTaskBoard',
};

const userGetGuildTaskDetailWithDiscussionHistoryRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Xem chi tiết nhiệm vụ và lịch sử thảo luận/sự kiện (mỗi comment có eventType, actorCode, actorRole nếu là sự kiện TaskBoard).',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      commentPageNumber: Joi.number().integer().min(1).max(1000).strict().default(1).description('Trang comment, 100 comment mỗi trang'),
    }).required(),
  },
  handler: 'userGetGuildTaskDetailWithDiscussionHistory',
};

const userPostDiscussionCommentOnGuildTaskRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description:
    'Lính đánh thuê thảo luận trên nhiệm vụ (hỏi, đề xuất cách làm) trước hoặc trong khi làm. Không đổi trạng thái. Không dùng cho nhiệm vụ đã huỷ.',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      mercenaryCode: mercenaryCodeSchema,
      commentContent: markdownContentSchema.required().description('Nội dung thảo luận (markdown)'),
    }).required(),
  },
  handler: 'userPostDiscussionCommentOnGuildTask',
};

const userClaimGuildTaskForMercenaryByLabelRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Nhận nhiệm vụ OPEN chưa có người nhận: gắn label mercenary:<CODE> (không assign) và chuyển sang CLAIMED.',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      mercenaryCode: mercenaryCodeSchema,
      claimMessage: Joi.string().allow('').max(5000).description('Lời nhắn khi nhận, ví dụ dự kiến thời gian'),
    }).required(),
  },
  handler: 'userClaimGuildTaskForMercenaryByLabel',
};

const userStartWorkingOnClaimedGuildTaskRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Lính đánh thuê đã nhận bắt đầu thực hiện: CLAIMED → IN_PROGRESS, kèm kế hoạch làm việc.',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      mercenaryCode: mercenaryCodeSchema,
      workPlanContent: Joi.string().allow('').max(20000).description('Kế hoạch thực hiện (markdown)'),
    }).required(),
  },
  handler: 'userStartWorkingOnClaimedGuildTask',
};

const userReportWorkProgressOnGuildTaskRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Lính đánh thuê báo cáo tiến độ khi IN_PROGRESS hoặc REWORK_REQUESTED. Không đổi trạng thái.',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      mercenaryCode: mercenaryCodeSchema,
      progressContent: markdownContentSchema.required().description('Nội dung tiến độ (markdown)'),
    }).required(),
  },
  handler: 'userReportWorkProgressOnGuildTask',
};

const userAbandonClaimedGuildTaskAndReleaseItRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Lính đánh thuê trả lại nhiệm vụ đang giữ: bỏ label mercenary, về OPEN để người khác nhận.',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      mercenaryCode: mercenaryCodeSchema,
      abandonReason: Joi.string().min(1).max(5000).required().description('Lý do trả lại'),
    }).required(),
  },
  handler: 'userAbandonClaimedGuildTaskAndReleaseIt',
};

const userSubmitGuildTaskDeliveryForAcceptanceRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Lính đánh thuê bàn giao kết quả: IN_PROGRESS/REWORK_REQUESTED → DELIVERED, kèm tóm tắt và link sản phẩm (PR, tài liệu...).',
  pre: [CommonMiddlewares.verifyPartnerApiKey],
  validate: {
    headers: partnerHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      mercenaryCode: mercenaryCodeSchema,
      deliverySummary: markdownContentSchema.required().description('Tóm tắt kết quả và cách kiểm tra (markdown)'),
      deliverableLinks: Joi.array()
        .items(
          Joi.string()
            .uri({ scheme: ['https'] })
            .max(500),
        )
        .max(20)
        .default([])
        .description('Link sản phẩm bàn giao (https)'),
    }).required(),
  },
  handler: 'userSubmitGuildTaskDeliveryForAcceptance',
};

// ---------- Điều phối viên: kiểm tra, yêu cầu làm lại, nghiệm thu, đánh giá, huỷ ----------

const adminPostCoordinatorCommentOnGuildTaskRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên thảo luận trên nhiệm vụ (trả lời câu hỏi, làm rõ yêu cầu). Không đổi trạng thái.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      coordinatorCode: coordinatorCodeSchema,
      commentContent: markdownContentSchema.required().description('Nội dung thảo luận (markdown)'),
    }).required(),
  },
  handler: 'adminPostCoordinatorCommentOnGuildTask',
};

const adminInspectDeliveredGuildTaskResultRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên kiểm tra (inspect) sản phẩm DELIVERED: PASSED → INSPECTED, FAILED → REWORK_REQUESTED, kèm báo cáo kiểm tra.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      coordinatorCode: coordinatorCodeSchema,
      inspectionResult: Joi.string()
        .valid(...Object.values(TASKBOARD_INSPECTION_RESULT))
        .required()
        .description(getEnumDescription(TASKBOARD_INSPECTION_RESULT)),
      inspectionReport: markdownContentSchema.required().description('Báo cáo kiểm tra: đã kiểm gì, kết quả từng tiêu chí (markdown)'),
    }).required(),
  },
  handler: 'adminInspectDeliveredGuildTaskResult',
};

const adminRequestReworkOnDeliveredGuildTaskRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên yêu cầu làm lại nhiệm vụ DELIVERED hoặc INSPECTED: → REWORK_REQUESTED, kèm lý do. Người nhận giữ nguyên.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      coordinatorCode: coordinatorCodeSchema,
      reworkReason: markdownContentSchema.required().description('Điểm cần sửa (markdown)'),
    }).required(),
  },
  handler: 'adminRequestReworkOnDeliveredGuildTask',
};

const adminAcceptGuildTaskResultAndCloseIssueRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description:
    'Điều phối viên nghiệm thu nhiệm vụ DELIVERED hoặc INSPECTED: → ACCEPTED và đóng issue (completed). Chỉ gọi khi người dùng đã xác nhận.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      coordinatorCode: coordinatorCodeSchema,
      acceptanceNote: Joi.string().allow('').max(5000).description('Ghi chú nghiệm thu'),
    }).required(),
  },
  handler: 'adminAcceptGuildTaskResultAndCloseIssue',
};

const adminReviewAcceptedGuildTaskResultWithRatingRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên đánh giá kết quả đã nghiệm thu: gắn label rating:<1-5>, ACCEPTED → REVIEWED, kèm nhận xét.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      coordinatorCode: coordinatorCodeSchema,
      taskRating: Joi.number()
        .integer()
        .min(TASKBOARD_TASK_RATING_RANGE.MIN_TASK_RATING)
        .max(TASKBOARD_TASK_RATING_RANGE.MAX_TASK_RATING)
        .strict()
        .required()
        .description('Điểm 1-5'),
      reviewContent: markdownContentSchema.required().description('Nhận xét chất lượng, điểm tốt, điểm cần cải thiện (markdown)'),
    }).required(),
  },
  handler: 'adminReviewAcceptedGuildTaskResultWithRating',
};

const adminCancelGuildTaskAndCloseIssueRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Điều phối viên huỷ nhiệm vụ chưa nghiệm thu: → CANCELLED và đóng issue (not_planned). Chỉ gọi khi người dùng đã xác nhận.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({
      taskIssueNumber: taskIssueNumberSchema,
      coordinatorCode: coordinatorCodeSchema,
      cancelReason: Joi.string().min(1).max(5000).required().description('Lý do huỷ'),
    }).required(),
  },
  handler: 'adminCancelGuildTaskAndCloseIssue',
};

const adminInitializeTaskBoardGithubLabelSetRouteConfig = {
  tags: [TASKBOARD_MODULE_NAME],
  description: 'Tạo sẵn bộ label cố định của TaskBoard (board, status, rank, category, rating) trên repo GitHub cấu hình. Label đã có được bỏ qua.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: systemHeaderSchema,
    payload: Joi.object({}).required(),
  },
  handler: 'adminInitializeTaskBoardGithubLabelSet',
};

module.exports = {
  ratelimit,
  adminAcceptGuildTaskResultAndCloseIssueRouteConfig,
  adminCancelGuildTaskAndCloseIssueRouteConfig,
  adminClassifyTaskRequestIntoGithubIssueRouteConfig,
  adminGetTaskRequestDetailByRequestIdRouteConfig,
  adminGetTaskRequestListForCoordinatorReviewRouteConfig,
  adminInitializeTaskBoardGithubLabelSetRouteConfig,
  adminInspectDeliveredGuildTaskResultRouteConfig,
  adminPostCoordinatorCommentOnGuildTaskRouteConfig,
  adminRejectTaskRequestWithCoordinatorReasonRouteConfig,
  adminRequestReworkOnDeliveredGuildTaskRouteConfig,
  adminReviewAcceptedGuildTaskResultWithRatingRouteConfig,
  userAbandonClaimedGuildTaskAndReleaseItRouteConfig,
  userClaimGuildTaskForMercenaryByLabelRouteConfig,
  userGetGuildTaskDetailWithDiscussionHistoryRouteConfig,
  userGetGuildTaskListFromTaskBoardRouteConfig,
  userPostDiscussionCommentOnGuildTaskRouteConfig,
  userReportWorkProgressOnGuildTaskRouteConfig,
  userStartWorkingOnClaimedGuildTaskRouteConfig,
  userSubmitNewTaskRequestForCoordinatorReviewRouteConfig,
  userSubmitGuildTaskDeliveryForAcceptanceRouteConfig,
};
