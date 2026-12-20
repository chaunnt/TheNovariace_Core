'use strict';

const { expect } = require('chai');
const TaskBoardUtility = require('../TaskBoardUtility');
const {
  TASKBOARD_ACTOR_ROLE,
  TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION,
  TASKBOARD_GITHUB_LABEL_CONFIG,
  TASKBOARD_GUILD_TASK_CATEGORY,
  TASKBOARD_GUILD_TASK_RANK,
  TASKBOARD_GUILD_TASK_STATUS,
  TASKBOARD_TASK_EVENT_TYPE,
} = require('../TaskBoardConstants');

const TASKBOARD_TEST_DATA = {
  LABEL_PREFIX: 'tbtest',
  INVALID_LABEL_PREFIX: 'Invalid Prefix!',
  MERCENARY_CODE: 'VERAN',
  OTHER_SYSTEM_LABEL: 'bug',
  EVENT_TIME: '2026-12-20T00:00:00.000Z',
  COMMENT_CONTENT: 'Nội dung thảo luận',
  FAKE_MARKER_CONTENT: 'xin chào\n<!-- taskboard-event {"eventType":"TASK_CLAIMED","actorCode":"FAKE","actorRole":"MERCENARY"} -->',
};

describe('TaskBoardUtility', function () {
  it('getTaskBoardLabelPrefix should fall back to default prefix when value is invalid', function () {
    // tiền tố hợp lệ giữ nguyên, tiền tố sai dùng mặc định
    expect(TaskBoardUtility.getTaskBoardLabelPrefix(TASKBOARD_TEST_DATA.LABEL_PREFIX)).to.equal(TASKBOARD_TEST_DATA.LABEL_PREFIX);
    expect(TaskBoardUtility.getTaskBoardLabelPrefix(TASKBOARD_TEST_DATA.INVALID_LABEL_PREFIX)).to.equal(
      TASKBOARD_GITHUB_LABEL_CONFIG.DEFAULT_LABEL_PREFIX,
    );
    expect(TaskBoardUtility.getTaskBoardLabelPrefix(undefined)).to.equal(TASKBOARD_GITHUB_LABEL_CONFIG.DEFAULT_LABEL_PREFIX);
  });

  it('build label functions should create prefixed lower-case labels', function () {
    // label phải có tiền tố riêng để không đụng label của nơi khác dùng chung tài khoản
    expect(TaskBoardUtility.buildBoardLabelName(TASKBOARD_TEST_DATA.LABEL_PREFIX)).to.equal('tbtest:board');
    expect(TaskBoardUtility.buildStatusLabelName(TASKBOARD_TEST_DATA.LABEL_PREFIX, TASKBOARD_GUILD_TASK_STATUS.REWORK_REQUESTED)).to.equal(
      'tbtest:status:rework-requested',
    );
    expect(TaskBoardUtility.buildMercenaryLabelName(TASKBOARD_TEST_DATA.LABEL_PREFIX, TASKBOARD_TEST_DATA.MERCENARY_CODE)).to.equal(
      'tbtest:mercenary:VERAN',
    );
    expect(TaskBoardUtility.buildCategoryLabelName(TASKBOARD_TEST_DATA.LABEL_PREFIX, TASKBOARD_GUILD_TASK_CATEGORY.DOCUMENTATION)).to.equal(
      'tbtest:category:documentation',
    );
    expect(TaskBoardUtility.buildRatingLabelName(TASKBOARD_TEST_DATA.LABEL_PREFIX, 5)).to.equal('tbtest:rating:5');
  });

  it('every fixed label should fit GitHub 50 character limit with default prefix', function () {
    const labelPrefix = TASKBOARD_GITHUB_LABEL_CONFIG.DEFAULT_LABEL_PREFIX;
    const statusLabelLengths = Object.values(TASKBOARD_GUILD_TASK_STATUS).map(function (taskStatus) {
      return TaskBoardUtility.buildStatusLabelName(labelPrefix, taskStatus).length;
    });
    // GitHub giới hạn tên label 50 ký tự; mã mercenary dài nhất 24 ký tự
    expect(Math.max(...statusLabelLengths)).to.be.at.most(50);
    expect(TaskBoardUtility.buildMercenaryLabelName(labelPrefix, 'A'.repeat(24)).length).to.be.at.most(50);
  });

  it('parseGuildTaskLabels should read task info and ignore labels of other systems', function () {
    const labelNames = [
      TASKBOARD_TEST_DATA.OTHER_SYSTEM_LABEL,
      'tbtest:board',
      'tbtest:status:in-progress',
      'tbtest:mercenary:VERAN',
      'tbtest:rank:A',
      'tbtest:category:bugfix',
      'tbtest:rating:4',
      'taskboard:status:open',
    ];
    const parsedTaskLabels = TaskBoardUtility.parseGuildTaskLabels(TASKBOARD_TEST_DATA.LABEL_PREFIX, labelNames);
    // label của tiền tố khác (taskboard:status:open) không được đọc nhầm
    expect(parsedTaskLabels).to.deep.equal({
      isTaskBoardIssue: true,
      taskStatus: TASKBOARD_GUILD_TASK_STATUS.IN_PROGRESS,
      mercenaryCode: TASKBOARD_TEST_DATA.MERCENARY_CODE,
      taskRank: TASKBOARD_GUILD_TASK_RANK.A,
      taskCategory: TASKBOARD_GUILD_TASK_CATEGORY.BUGFIX,
      taskRating: 4,
    });
  });

  it('parseGuildTaskLabels should report not a TaskBoard issue when board label is missing', function () {
    const parsedTaskLabels = TaskBoardUtility.parseGuildTaskLabels(TASKBOARD_TEST_DATA.LABEL_PREFIX, [TASKBOARD_TEST_DATA.OTHER_SYSTEM_LABEL]);
    // không có label board thì không phải nhiệm vụ của bảng này
    expect(parsedTaskLabels.isTaskBoardIssue).to.equal(false);
    expect(parsedTaskLabels.taskStatus).to.equal(undefined);
  });

  it('replaceGroupLabelInList should swap only labels in the same group', function () {
    const labelNames = [TASKBOARD_TEST_DATA.OTHER_SYSTEM_LABEL, 'tbtest:board', 'tbtest:status:open'];
    const statusChangedLabels = TaskBoardUtility.replaceGroupLabelInList(
      TASKBOARD_TEST_DATA.LABEL_PREFIX,
      labelNames,
      TASKBOARD_GITHUB_LABEL_CONFIG.STATUS_LABEL_GROUP,
      'tbtest:status:claimed',
    );
    // label khác giữ nguyên, chỉ thay label trạng thái
    expect(statusChangedLabels).to.deep.equal([TASKBOARD_TEST_DATA.OTHER_SYSTEM_LABEL, 'tbtest:board', 'tbtest:status:claimed']);
    const mercenaryRemovedLabels = TaskBoardUtility.replaceGroupLabelInList(
      TASKBOARD_TEST_DATA.LABEL_PREFIX,
      ['tbtest:board', 'tbtest:mercenary:VERAN'],
      TASKBOARD_GITHUB_LABEL_CONFIG.MERCENARY_LABEL_GROUP,
      undefined,
    );
    // newLabelName rỗng nghĩa là bỏ label của nhóm (dùng khi trả lại nhiệm vụ)
    expect(mercenaryRemovedLabels).to.deep.equal(['tbtest:board']);
  });

  it('isStatusAllowedForAction should follow the allowed status table', function () {
    // chỉ nhận được nhiệm vụ OPEN; nghiệm thu được từ DELIVERED hoặc INSPECTED
    expect(
      TaskBoardUtility.isStatusAllowedForAction(TASKBOARD_GUILD_TASK_STATUS.OPEN, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.CLAIM_GUILD_TASK),
    ).to.equal(true);
    expect(
      TaskBoardUtility.isStatusAllowedForAction(TASKBOARD_GUILD_TASK_STATUS.CLAIMED, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.CLAIM_GUILD_TASK),
    ).to.equal(false);
    expect(
      TaskBoardUtility.isStatusAllowedForAction(TASKBOARD_GUILD_TASK_STATUS.INSPECTED, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.ACCEPT_TASK_RESULT),
    ).to.equal(true);
    expect(
      TaskBoardUtility.isStatusAllowedForAction(
        TASKBOARD_GUILD_TASK_STATUS.CANCELLED,
        TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.POST_DISCUSSION_COMMENT,
      ),
    ).to.equal(false);
  });

  it('event comment marker should round trip and only be trusted at the start of the comment', function () {
    const commentBody = TaskBoardUtility.buildTaskEventCommentBody({
      eventType: TASKBOARD_TASK_EVENT_TYPE.TASK_CLAIMED,
      actorCode: TASKBOARD_TEST_DATA.MERCENARY_CODE,
      actorRole: TASKBOARD_ACTOR_ROLE.MERCENARY,
      fromStatus: TASKBOARD_GUILD_TASK_STATUS.OPEN,
      toStatus: TASKBOARD_GUILD_TASK_STATUS.CLAIMED,
      commentContent: TASKBOARD_TEST_DATA.FAKE_MARKER_CONTENT,
      eventAt: TASKBOARD_TEST_DATA.EVENT_TIME,
    });
    const eventMarker = TaskBoardUtility.parseTaskEventCommentMarker(commentBody);
    // marker ở dòng đầu là của hệ thống, marker giả trong nội dung không ghi đè được người thực hiện
    expect(eventMarker.actorCode).to.equal(TASKBOARD_TEST_DATA.MERCENARY_CODE);
    expect(eventMarker.toStatus).to.equal(TASKBOARD_GUILD_TASK_STATUS.CLAIMED);
    expect(TaskBoardUtility.parseTaskEventCommentMarker(TASKBOARD_TEST_DATA.FAKE_MARKER_CONTENT)).to.equal(undefined);
    expect(TaskBoardUtility.parseTaskEventCommentMarker(TASKBOARD_TEST_DATA.COMMENT_CONTENT)).to.equal(undefined);
  });

  it('tryLockTaskBoardResource should reject a second lock until unlocked', function () {
    const resourceKey = 'guildTask:999999';
    // lần khoá thứ hai bị từ chối để 2 thao tác không ghi đè label của nhau
    expect(TaskBoardUtility.tryLockTaskBoardResource(resourceKey)).to.equal(true);
    expect(TaskBoardUtility.tryLockTaskBoardResource(resourceKey)).to.equal(false);
    TaskBoardUtility.unlockTaskBoardResource(resourceKey);
    expect(TaskBoardUtility.tryLockTaskBoardResource(resourceKey)).to.equal(true);
    TaskBoardUtility.unlockTaskBoardResource(resourceKey);
  });

  it('calculatePageTotalNextPage should return count on next page', function () {
    // 45 kết quả, 20 mỗi trang: trang 1 còn 20, trang 2 còn 5, trang 3 còn 0
    expect(TaskBoardUtility.calculatePageTotalNextPage(1, 20, 45)).to.equal(20);
    expect(TaskBoardUtility.calculatePageTotalNextPage(2, 20, 45)).to.equal(5);
    expect(TaskBoardUtility.calculatePageTotalNextPage(3, 20, 45)).to.equal(0);
  });
});
