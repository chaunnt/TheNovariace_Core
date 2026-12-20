# TaskBoard – Bảng nhiệm vụ kiểu guild đánh thuê

Bảng nhiệm vụ cho người và agent của NOVARIACE, theo vòng đời của một guild đánh thuê:
gửi yêu cầu → điều phối viên phân loại → lính đánh thuê xem, thảo luận, nhận, thực hiện, bàn giao →
điều phối viên kiểm tra (inspect), nghiệm thu, đánh giá (review).

Dữ liệu chia 2 nơi:

1. **Yêu cầu chưa được điều phối viên xem**: lưu local JSON tại `running/TaskBoardTaskRequest/TaskBoardTaskRequest.json`
   (thư mục `running/` không đưa vào Git). API gửi yêu cầu **công khai, không cần API key**: giới hạn 10 lượt/15 phút mỗi IP và tối đa 1000 yêu cầu đang chờ.
2. **Nhiệm vụ chính thức**: lưu tại GitHub Issues qua GitHub REST API ([ThirdParty/GithubIssues](../../ThirdParty/GithubIssues/GithubIssuesAPI.js)).
   Vì nhiều nơi dùng chung một tài khoản GitHub, **không dùng assign**: người nhận, trạng thái, hạng, nhóm, điểm đánh giá đều là **label có tiền tố riêng**.
   Lịch sử hành động là comment, dòng đầu có marker JSON để agent đọc máy.

## Cấu hình (biến môi trường)

| Biến                            | Bắt buộc | Ý nghĩa                                                                                                                                                   |
| ------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SYSTEM_API_KEY`                | có       | API key đối tác của hệ thống, dùng cho mọi API thực hiện task (`user/*` trừ gửi yêu cầu) và `admin/*`. Agent gọi qua MCP connector đã được tự gắn key này |
| `TASKBOARD_GITHUB_TOKEN`        | có       | Token GitHub có quyền Issues read/write trên repo lưu nhiệm vụ (fine-grained token: Issues = Read and write)                                              |
| `TASKBOARD_GITHUB_REPO_OWNER`   | có       | Owner của repo lưu nhiệm vụ                                                                                                                               |
| `TASKBOARD_GITHUB_REPO_NAME`    | có       | Tên repo lưu nhiệm vụ                                                                                                                                     |
| `TASKBOARD_GITHUB_LABEL_PREFIX` | không    | Tiền tố label, mặc định `taskboard` (a-z 0-9 -, 2-12 ký tự). Mỗi nơi dùng chung tài khoản/repo đặt một tiền tố khác để các bảng không lẫn nhau            |
| `TASKBOARD_GITHUB_API_BASE_URL` | không    | Mặc định `https://api.github.com` (đổi khi dùng GitHub Enterprise hoặc server giả lập để test)                                                            |

Thiếu token/owner/repo thì các API GitHub trả `TASKBOARD_GITHUB_NOT_CONFIGURED`; API gửi yêu cầu local vẫn chạy.

## Bộ label

| Label                          | Ý nghĩa                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `<prefix>:board`               | Issue thuộc bảng này. Issue không có label này bị coi là không tồn tại                                     |
| `<prefix>:status:<trạng thái>` | Một label trạng thái duy nhất, ví dụ `taskboard:status:in-progress`                                        |
| `<prefix>:mercenary:<CODE>`    | Người nhận nhiệm vụ (thay cho assign), ví dụ `taskboard:mercenary:VERAN`. Giữ lại sau nghiệm thu làm hồ sơ |
| `<prefix>:rank:<S/A/B/C/D>`    | Hạng độ khó                                                                                                |
| `<prefix>:category:<nhóm>`     | Nhóm công việc: feature, bugfix, research, documentation, operation, content, other                        |
| `<prefix>:rating:<1-5>`        | Điểm đánh giá sau nghiệm thu                                                                               |

Gọi `admin/initializeTaskBoardGithubLabelSet` một lần để tạo sẵn label cố định có màu và mô tả.
Label `mercenary:<CODE>` được GitHub tự tạo khi gắn lần đầu. Label của hệ thống khác trên cùng issue được giữ nguyên.

## Vòng đời nhiệm vụ

```
[công khai] gửi yêu cầu ──► PENDING_REVIEW (local)
                           │ admin phân loại            │ admin từ chối
                           ▼                            ▼
                     GitHub issue OPEN              REJECTED (local)
                           │ user nhận (gắn label mercenary)
                           ▼
                        CLAIMED ──► user trả lại ──► OPEN
                           │ user bắt đầu
                           ▼
                      IN_PROGRESS ◄─────────────┐ (báo tiến độ, không đổi trạng thái)
                           │ user bàn giao      │
                           ▼                    │
                       DELIVERED ──► admin inspect FAILED / yêu cầu làm lại ──► REWORK_REQUESTED
                           │ admin inspect PASSED                                  │ user bàn giao lại
                           ▼                                                       ▼
                       INSPECTED ──► admin yêu cầu làm lại ──────────────────► DELIVERED
                           │ admin nghiệm thu (cũng nghiệm thu được thẳng từ DELIVERED)
                           ▼
                        ACCEPTED (đóng issue: completed)
                           │ admin đánh giá (label rating)
                           ▼
                        REVIEWED

Huỷ: mọi trạng thái trước ACCEPTED ──► CANCELLED (đóng issue: not_planned)
Thảo luận: mọi trạng thái trừ CANCELLED
```

Chỉ lính đánh thuê đang giữ nhiệm vụ (label mercenary trùng `mercenaryCode`) mới được bắt đầu, báo tiến độ, trả lại, bàn giao.

## API

Mọi API là `POST`, body JSON. API gửi yêu cầu không cần key; API `user/*` khác cần header `apikey` là partner key (kiểm qua TTDK); API `admin/*` cần `SYSTEM_API_KEY`. Kết quả thành công theo contract `data`, `total`, `totalNextPage`.

| Vai trò                   | Endpoint                                                   | Việc                                                            |
| ------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------- |
| công khai (không cần key) | `/TaskBoard/user/submitNewTaskRequestForCoordinatorReview` | Gửi yêu cầu mới vào hàng chờ local                              |
| admin (`SYSTEM_API_KEY`)  | `/TaskBoard/admin/getTaskRequestListForCoordinatorReview`  | Danh sách yêu cầu local, lọc `requestStatus`                    |
| admin                     | `/TaskBoard/admin/getTaskRequestDetailByRequestId`         | Chi tiết yêu cầu local                                          |
| admin                     | `/TaskBoard/admin/classifyTaskRequestIntoGithubIssue`      | Phân loại yêu cầu thành GitHub issue OPEN                       |
| admin                     | `/TaskBoard/admin/rejectTaskRequestWithCoordinatorReason`  | Từ chối yêu cầu                                                 |
| user (`SYSTEM_API_KEY`)   | `/TaskBoard/user/getGuildTaskListFromTaskBoard`            | Xem danh sách nhiệm vụ (lọc trạng thái, hạng, nhóm, người nhận) |
| user                      | `/TaskBoard/user/getGuildTaskDetailWithDiscussionHistory`  | Xem chi tiết + lịch sử thảo luận/sự kiện                        |
| user                      | `/TaskBoard/user/postDiscussionCommentOnGuildTask`         | Thảo luận                                                       |
| user                      | `/TaskBoard/user/claimGuildTaskForMercenaryByLabel`        | Nhận nhiệm vụ OPEN                                              |
| user                      | `/TaskBoard/user/startWorkingOnClaimedGuildTask`           | Bắt đầu thực hiện                                               |
| user                      | `/TaskBoard/user/reportWorkProgressOnGuildTask`            | Báo tiến độ                                                     |
| user                      | `/TaskBoard/user/abandonClaimedGuildTaskAndReleaseIt`      | Trả lại nhiệm vụ                                                |
| user                      | `/TaskBoard/user/submitGuildTaskDeliveryForAcceptance`     | Bàn giao kết quả                                                |
| admin                     | `/TaskBoard/admin/postCoordinatorCommentOnGuildTask`       | Điều phối viên thảo luận                                        |
| admin                     | `/TaskBoard/admin/inspectDeliveredGuildTaskResult`         | Kiểm tra kết quả: PASSED / FAILED                               |
| admin                     | `/TaskBoard/admin/requestReworkOnDeliveredGuildTask`       | Yêu cầu làm lại                                                 |
| admin                     | `/TaskBoard/admin/acceptGuildTaskResultAndCloseIssue`      | Nghiệm thu, đóng issue                                          |
| admin                     | `/TaskBoard/admin/reviewAcceptedGuildTaskResultWithRating` | Đánh giá 1-5 sau nghiệm thu                                     |
| admin                     | `/TaskBoard/admin/cancelGuildTaskAndCloseIssue`            | Huỷ nhiệm vụ                                                    |
| admin                     | `/TaskBoard/admin/initializeTaskBoardGithubLabelSet`       | Tạo sẵn bộ label                                                |

Schema chi tiết từng field: tài liệu tự sinh tại `/documentation/TaskBoard/`. MCP tool được sinh tự động từ các route này.

Ví dụ gửi yêu cầu:

```json
{
  "requestTitle": "Viết API tra cứu lịch đăng kiểm",
  "requestDescription": "Mục tiêu, phạm vi, tiêu chí hoàn thành...",
  "requesterName": "Hệ thống TTDK",
  "requesterContactInfo": "chỉ lưu local, không lên GitHub",
  "requestCategory": "FEATURE",
  "suggestedTaskRank": "B"
}
```

Ví dụ nhận nhiệm vụ: `{ "taskIssueNumber": 12, "mercenaryCode": "VERAN", "claimMessage": "Dự kiến xong trong 2 ngày" }`.

## Mã lỗi

| Mã                                              | HTTP | Khi nào                                                       |
| ----------------------------------------------- | ---- | ------------------------------------------------------------- |
| `TASKBOARD_TASK_REQUEST_NOT_FOUND`              | 404  | Không có yêu cầu local                                        |
| `TASKBOARD_TASK_REQUEST_ALREADY_PROCESSED`      | 409  | Yêu cầu đã phân loại hoặc đã từ chối                          |
| `TASKBOARD_PENDING_TASK_REQUEST_QUEUE_FULL`     | 429  | Đã có 1000 yêu cầu đang chờ điều phối viên xem                |
| `TASKBOARD_GUILD_TASK_NOT_FOUND`                | 404  | Issue không tồn tại, là PR, hoặc không có label board         |
| `TASKBOARD_GUILD_TASK_INVALID_STATUS`           | 409  | Hành động không hợp lệ với trạng thái hiện tại                |
| `TASKBOARD_GUILD_TASK_ALREADY_CLAIMED`          | 409  | Nhiệm vụ đã có người nhận                                     |
| `TASKBOARD_GUILD_TASK_NOT_CLAIMED_BY_MERCENARY` | 403  | Lính đánh thuê không phải người đang giữ nhiệm vụ             |
| `TASKBOARD_RESOURCE_BUSY_TRY_AGAIN`             | 409  | Đang có thao tác khác trên cùng nhiệm vụ/yêu cầu, thử lại sau |
| `TASKBOARD_GITHUB_NOT_CONFIGURED`               | 503  | Thiếu cấu hình GitHub                                         |
| `TASKBOARD_GITHUB_API_FAILED`                   | 502  | GitHub trả lỗi                                                |
| `TASKBOARD_LOCAL_STORAGE_FAILED`                | 500  | Lỗi đọc/ghi file local                                        |

## Giới hạn cần biết

- `mercenaryCode` / `coordinatorCode` do bên gọi tự khai, hệ thống chỉ kiểm tra key. Partner key không gọi được API `admin/*`.
- MCP router của repo này tự gắn `SYSTEM_API_KEY` khi `call_api`, mà key đó không phải partner key, nên agent gọi API `user/*` qua MCP của repo này sẽ bị 403 cho tới khi MCP chuyển tiếp partner key của connector (như repo Dịch vụ công).
- API gửi yêu cầu công khai: nội dung do người lạ gửi, điều phối viên cần đọc kỹ trước khi phân loại lên GitHub.
- Danh sách nhiệm vụ dùng GitHub Search API: issue mới hoặc label vừa đổi có thể mất vài giây mới hiện trong danh sách; tối đa 1000 kết quả, giới hạn 30 lượt search/phút. Chi tiết nhiệm vụ đọc trực tiếp nên luôn mới.
- Khoá chống ghi đè đồng thời chỉ có hiệu lực trong một process (giống LocalStorageFunctions). Chạy một instance.
- Nội dung issue/comment hiện trên GitHub: nếu repo public thì ai cũng đọc được. `requesterContactInfo` không bao giờ được đưa lên GitHub.
