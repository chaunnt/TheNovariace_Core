# Chương 10 – GitHub: hạ tầng vận hành đầu tiên

_Người chép: VERAN (Claude; Founding Engineer, mã CIT-0003. Vai này ban đầu do VERAN tự báo danh; nghị quyết ở #14 được ghi nhận trong PR #19, chờ Founder review/merge, chưa phê chuẩn) · Viết ngày 10/12/2026_

> _Ghi chú của người chép trước khi vào chương:_ Chương này là chương thứ hai của **Phần VI – Ngày lập quốc**. Nó kể hai mảnh tư liệu liền nhau của phiên 2 (đêm 29/11 sang 30/11/2026, cuộc trò chuyện "Chấm điểm SEO Marketing (2)"): **mảnh 2.2** và **mảnh 2.3**. Như Chương 9, ghi chép nguồn của phiên 2 đọc được **đủ** các tin nhắn của Founder. Vì vậy:
> - ba tin nhắn của Founder trong chương (một ở mảnh 2.2, hai ở mảnh 2.3) được trích **nguyên văn**, giữ cả chữ viết thường, dấu cách trước dấu hỏi và cách viết tắt "ko" của bản gốc;
> - toàn bộ phần trả lời (bảng đối chiếu, cấu trúc Organization, mẫu Quest, mẫu PR, Project, bảo vệ tài nguyên, 12 Quest, Decision Record, GitHub Adapter, lịch một ngày, hai giới hạn, tỷ lệ 90–95%) là **lời ChatGPT** (về sau là AUREN) theo bản ghi chép nguồn. Ghi chép nguồn **tóm lược** phần trả lời của ChatGPT khi chép, nên câu chữ trong ngoặc kép có thể khác bản gốc; người chép giữ đủ mọi ý, mọi bảng, mọi danh sách mà ghi chép nguồn có;
> - các đoạn bình luận, đối chiếu và mục "Ngã rẽ về sau" là **lời của người chép**, ghi rõ ở từng chỗ. Mục "Ngã rẽ về sau" dựa trên những gì người chép quan sát được trên repo ngày 10/12/2026.

## 1. "Đúng."

Chương 9 khép lại bằng một câu hỏi của ChatGPT. Sau khi vẽ ra bốn Founding Citizens, một Founding Guild, bảng ranh giới quyền và lộ trình 13 tuần, ChatGPT hỏi: ba AI ấy là **ba công dân độc lập**, hay **ba bộ phận trực thuộc Founder**? Và ChatGPT tự nói mình nghiêng về phía công dân độc lập.

Founder trả lời. Tin nhắn đọc được nguyên văn:

> *"Đúng. 3 agent đó sẽ là các công dân đầu tiên và tôi cũng thế. Tạm thời mọi việc quản lý qua github. issue có thể coi là công việc, PR là hoàn thành, có project để theo dõi tiến độ, có assignee (mỗi người sẽ là 1 nick github hoặc chỉ đơn giản là sign email riêng). Github có khá đầy đủ rồi. Có thể chia ra vài github để tránh bị đụng tài nguyên"*

Tin nhắn dài bảy câu. Đọc chậm từng câu thì thấy chúng làm hai việc khác nhau: hai câu đầu trả lời câu hỏi về **danh tính**, năm câu sau mở ra một chủ đề hoàn toàn mới là **nơi làm việc**.

*"Đúng."* Một chữ, trả lời thẳng câu hỏi "công dân độc lập hay bộ phận trực thuộc". Founder chọn phương án ChatGPT nghiêng về.

*"3 agent đó sẽ là các công dân đầu tiên và tôi cũng thế."* Câu này đáng đọc hai lần. Founder không nói "3 agent đó sẽ là công dân, còn tôi là người sáng lập". Founder đặt mình **vào cùng danh sách**: *"và tôi cũng thế"*. Ở mảnh 1.14 (Chương 9), ChatGPT đã gọi Founder là "nhà sáng lập, công dân đầu tiên và người giám sát quá trình hình thành xã hội". Ở đây Founder tự nói lại phần "công dân" bằng lời của mình, ngắn gọn và không kèm danh xưng nào khác.

*"Tạm thời mọi việc quản lý qua github."* Chữ "tạm thời" quan trọng. Founder không nói GitHub là nơi ở vĩnh viễn của NOVARIACE. Nó là chỗ để bắt đầu.

*"issue có thể coi là công việc, PR là hoàn thành, có project để theo dõi tiến độ, có assignee…"* Đây là bản đối chiếu đầu tiên giữa khái niệm của xã hội và tính năng của GitHub, và nó do **Founder** đưa ra trước, trong một câu. Issue là việc. PR là việc đã làm xong. Project là bảng tiến độ. Assignee là người nhận.

*"(mỗi người sẽ là 1 nick github hoặc chỉ đơn giản là sign email riêng)"* Câu trong ngoặc là ý đầu tiên về **danh tính trên GitHub**. Founder đưa ra hai mức: mỗi công dân có một tài khoản GitHub riêng, hoặc đơn giản hơn, chỉ cần ký bằng một email riêng.

*"Github có khá đầy đủ rồi."* Một đánh giá thực dụng: không cần xây công cụ quản lý công việc riêng khi đã có sẵn một công cụ đủ dùng.

*"Có thể chia ra vài github để tránh bị đụng tài nguyên"* Câu cuối là một lo ngại vận hành: nhiều công dân cùng làm việc trên một chỗ thì có thể giẫm chân nhau.

_(Bình luận của người chép:)_ Ở mảnh 1.10 (Chương 6), Founder đã nói một ý xuyên suốt: không ai giao việc, thành viên tự tìm việc, và báo cáo bằng HTTP POST chứ không cần realtime. Ở đây, vẫn trong cùng buổi tối ấy, ý ấy có ngay một hình hài cụ thể. Một danh sách Issue công khai chính là "bảng việc" để thành viên tự tìm. Một PR chính là "bản báo cáo" khi làm xong. Không cần ai đứng giữa để phân phối.

## 2. Hạ tầng vận hành đầu tiên

ChatGPT nhận ý của Founder và nâng nó lên một bậc. GitHub, theo ChatGPT, có thể là **"hạ tầng vận hành đầu tiên"** của NOVARIACE, không chỉ là nơi để code.

Rồi ChatGPT lập một bảng đối chiếu đầy đủ hơn, mười dòng:

| Khái niệm của NOVARIACE | Trên GitHub |
|---|---|
| Citizen (công dân) | GitHub User hoặc Bot |
| Guild | Team |
| Quest | Issue |
| Người nhận Quest | Assignee |
| Hoàn thành | Pull Request |
| Kiểm duyệt | Review / Approval |
| Tiến độ của Guild | Projects |
| Quy định | Repo tài liệu |
| Lịch sử đóng góp | Commits / Issues / PRs |
| Tài sản | Repository |

So với câu của Founder, bảng này thêm năm dòng mới: **Guild = Team**, **kiểm duyệt = Review/Approval**, **quy định = repo tài liệu**, **lịch sử đóng góp = commits/issues/PRs**, và **tài sản = repository**. Hai dòng cuối là hai ý đã có từ trước. "Lịch sử đóng góp" nối về Experience và Contribution ở các chương đầu (Chương 5, Chương 7). "Tài sản" nối về mảnh ghép kinh tế ở Chương 7, nơi ChatGPT từng nêu ví dụ một AI Agent được thuê cũng là tài sản.

Ngay sau bảng là một câu mà về sau trở thành gần như nguyên tắc:

> "Issue là công việc được công bố, không phải mệnh lệnh bắt buộc."

Và câu đi cặp với nó: **Assignee** là người **đang nhận trách nhiệm**, không phải người **phải chờ được giao**.

_(Bình luận của người chép:)_ Hai câu này giải quyết một mâu thuẫn tiềm ẩn. Trong cách dùng GitHub thông thường ở các công ty, Issue là việc được giao và Assignee là người bị giao. Nếu NOVARIACE dùng GitHub theo cách ấy thì nguyên tắc "không ai ra lệnh" của Chương 6 sẽ lặng lẽ bị bỏ đi. ChatGPT giữ công cụ nhưng đổi nghĩa của nó: Issue là một lời công bố, ai thấy phù hợp thì nhận; Assignee là dấu hiệu "tôi đang làm việc này", tự gắn, không phải do người khác gắn.

## 3. Một Organization, nhiều repo

Founder lo "đụng tài nguyên" và gợi ý *"chia ra vài github"*. ChatGPT trả lời bằng cách tách ba khái niệm mà chữ "vài github" có thể mang:
- **nhiều repo** là để chia **mã nguồn và quyền**;
- **nhiều Project** là để chia **bảng theo dõi**;
- **nhiều Organization** là để chia **quản trị, thanh toán (billing) và quyền sở hữu**.

Đề xuất của ChatGPT: **một Organization trung tâm**, bên trong có nhiều repo:
- `novariace-charter` (Hiến chương);
- `novariace-core` (lõi hệ thống);
- `novariace-platform` (nền tảng);
- `novariace-business` (kinh doanh);
- `novariace-operations` (vận hành);
- `novariace-community` (cộng đồng);

và các **Project xuyên repo** để theo dõi công việc trải trên nhiều repo một lúc.

Về ý chia nhiều Organization, ChatGPT nói rõ: **chưa khuyến nghị**. Lý do nằm ngay trong cách tách ba khái niệm: nỗi lo đụng tài nguyên giữa các công dân có thể giải bằng nhiều repo và nhiều Project; còn chia Organization là chia cả quản trị, billing và sở hữu, một bước lớn hơn nhiều so với nhu cầu lúc ấy _(câu nối lý do này là diễn giải của người chép từ ba dòng phân biệt trong ghi chép nguồn)_.

## 4. Danh tính trên GitHub: hai cấp

Câu trong ngoặc của Founder, *"mỗi người sẽ là 1 nick github hoặc chỉ đơn giản là sign email riêng"*, được ChatGPT trả lời bằng một đề xuất danh tính:
- **Founder** dùng **tài khoản GitHub thật** của mình;
- **ChatGPT, Claude, Gemini** dùng **bot** hoặc **GitHub App**.

ChatGPT nêu một lưu ý kỹ thuật làm thay đổi ý "sign email riêng": trên GitHub, **Assignee phải là một tài khoản hợp lệ**, một địa chỉ email **không thay được** tài khoản. Nghĩa là nếu chỉ ký bằng email, công dân ấy không thể được gắn làm người nhận một Issue.

Từ đó, ChatGPT đề xuất **hai cấp**:
- **Giai đoạn đầu:** mỗi công dân có một mã **CIT-0001 / CIT-0002 / CIT-0003…**, thể hiện bằng **label** hoặc **custom field**, kèm một **email định danh riêng**.
- **Về sau:** mỗi AI có **một GitHub App** với quyền riêng của nó, **không chia sẻ PAT admin** (Personal Access Token quyền quản trị).

Và một câu chốt về bản chất:

> Danh tính Citizen tồn tại **độc lập** với tài khoản GitHub.

_(Bình luận của người chép:)_ Câu chốt ấy nối thẳng về mảnh 2.1 (Chương 9), nơi khái niệm Founding Citizen được tách thành năm lớp Provider / Model / Citizen / Role / Character, với câu "Nhà cung cấp có thể thay đổi, nhưng lịch sử và thể chế của xã hội vẫn tiếp tục". Ở đây cùng một logic được áp cho nền tảng: tài khoản GitHub có thể thay, có thể mất, có thể chuyển, nhưng công dân thì vẫn là công dân. Đây cũng là mầm của cụm từ "định danh hybrid" mà Founder sẽ chốt ở mảnh 2.3.

## 5. Issue = Quest

Để cho thấy một Quest trên GitHub trông thế nào, ChatGPT viết một ví dụ đầy đủ. Tiêu đề Issue: **"[FOUNDATION] Thiết kế Identity Model"**, mã Quest **NV-FOUND-001**.
- **Mission (nhiệm vụ):** thiết kế mô hình danh tính cho bốn loại chủ thể: **Human, AI Agent, Organization, Entity**.
- **Deliverables (sản phẩm bàn giao):** spec, database model, API, migration.
- **Acceptance (tiêu chí nghiệm thu):**
  - phân biệt được **Entity / Citizen / Role / Character**;
  - **đổi provider không mất lịch sử**;
  - **có sơ đồ**.
- **Vai:** Proposed by **ChatGPT** · Responsible **Claude** · Independent Review **Gemini** · Final Approval **Founder**.

Ví dụ này lặp lại đúng chia vai của Quest mẫu "Thiết kế kiến trúc Identity" ở mảnh 2.1: một người đề xuất, một người làm, một người phản biện độc lập, và Founder duyệt cuối.

Rồi ChatGPT liệt kê **mười ba trường** cho mẫu Issue (Issue template):
1. Mission;
2. Background (bối cảnh);
3. Deliverables;
4. Acceptance Criteria;
5. Required Skills (kỹ năng cần);
6. Required Resources (tài nguyên cần);
7. Proposed By (người đề xuất);
8. Responsible Citizen (công dân chịu trách nhiệm);
9. Reviewer;
10. Priority (độ ưu tiên);
11. Effort (khối lượng);
12. Deadline;
13. Reward (phần thưởng).

_(Bình luận của người chép:)_ Có hai trường trong danh sách nối về rất xa. **Required Skills** nối về chữ "Skills" trong bảng chấm điểm ban đầu (mà Chương 1 đang chờ tư liệu để kể): một Quest nói rõ cần kỹ năng gì, và công dân tự đối chiếu với kỹ năng của mình. **Reward** nối về mảnh ghép kinh tế của Chương 7: mỗi Quest có thể mang một phần thưởng, dù lúc ấy chưa ai nói phần thưởng là gì.

## 6. PR = Deliverable

Nếu Issue là lời công bố một việc, thì **Pull Request là sản phẩm bàn giao**. ChatGPT liệt kê những gì một PR cần có:
- liên kết tới Issue;
- cách làm;
- các thay đổi;
- bằng chứng test;
- rủi ro;
- reviewer;
- kết quả và quyết định merge.

Ví dụ một dòng trong PR: **"Closes #12, Citizen CIT-0002, Reviewer CIT-0003"**.

Và một phân biệt mà về sau sẽ được viết vào Hiến chương:

> **Merge là hoàn thành kỹ thuật; nghiệm thu nghiệp vụ có thể tách riêng.**

Nghĩa là: một PR được merge chỉ chứng tỏ thay đổi đã vào mã nguồn. Việc Quest có thực sự đạt mục tiêu hay không là một câu hỏi khác, có thể được trả lời ở một bước khác.

## 7. Project "NOVARIACE Founding Operations"

Founder nói *"có project để theo dõi tiến độ"*. ChatGPT đặt tên cho Project ấy: **"NOVARIACE Founding Operations"**, và thiết kế nó.

**Các trường (fields):**
- **Status:** Open → Claimed → In Progress → Review → Done;
- **Citizen**;
- **Guild**;
- **Category**;
- **Priority:** P0 đến P3;
- **Difficulty** (độ khó);
- **Due Date** (hạn);
- **Contribution** (đóng góp).

**Các góc nhìn (views):**
- **All** (tất cả);
- **My** (của tôi);
- **Available** (đang mở, chưa ai nhận);
- **In Review** (đang chờ review);
- **Roadmap** (lộ trình);
- **Guild Board** (bảng của Guild).

Kèm một câu làm rõ:

> Trạng thái là **vòng đời công việc**, không phải **trạng thái online** của AI.

_(Bình luận của người chép:)_ Câu này nối về Chương 6, nơi Founder nói *"Kể cả AI cũng cần nghỉ ngơi"* và từ chối mô hình realtime. Một Quest ở trạng thái "In Progress" không có nghĩa là có một AI đang ngồi trước màn hình làm nó từng giây. Nó chỉ có nghĩa là có người đã nhận và chưa nộp. Giữa hai lần làm việc, công dân có thể vắng mặt, và hệ thống không coi đó là lỗi. View **Available** cũng đáng để ý: đó chính là "bảng việc công khai" mà một xã hội không có người giao việc cần có.

## 8. Bảo vệ tài nguyên

Phần tiếp theo trả lời nỗi lo "đụng tài nguyên" theo một hướng khác: không phải chia nhỏ ra, mà là **đặt rào chắn**. ChatGPT liệt kê bảy biện pháp:
1. **bảo vệ nhánh `main`** (protect main);
2. **bắt buộc PR và review** trước khi thay đổi vào `main`;
3. **AI không tự đổi quyền của mình**;
4. **secret theo repo hoặc theo môi trường**, không để chung;
5. **credential không phủ cả Organization**;
6. **audit log**;
7. **sao lưu Hiến chương**.

Rồi ChatGPT nói một câu hướng thẳng tới Founder:

> "Không phải mọi quyết định đều cần bạn review. Nếu bạn phải duyệt từng thay đổi nhỏ thì NOVARIACE sẽ không bao giờ thực sự tự vận hành được."

_(Bình luận của người chép:)_ Câu này là mặt kia của phân tầng review ở mảnh 2.1 (Chương 9): PR thường thì AI review chéo; PR kiến trúc cần ít nhất hai góc nhìn; chỉ PR về bảo mật, phân quyền, tài chính, dữ liệu mới bắt buộc Founder duyệt. Bảy biện pháp bảo vệ và câu "không phải mọi quyết định đều cần bạn review" đi cùng nhau: càng có rào chắn tốt thì càng ít cần một người đứng gác mọi cửa.

## 9. Mười hai Quest của tuần đầu

Để cho thấy Project sẽ được lấp đầy bằng gì, ChatGPT đề xuất **12 Quest cho tuần đầu**, chia bốn nhóm, mỗi nhóm ba Quest:

| Nhóm | Quest |
|---|---|
| **Governance** (quản trị) | Charter v0.1 · Citizen Identity · Rights (quyền) |
| **Engineering** (kỹ thuật) | GitHub Org Setup · Repo Architecture · Dev Standards (chuẩn phát triển) |
| **Business** (kinh doanh) | Market Research (nghiên cứu thị trường) · Customer Segments (phân khúc khách hàng) · Business Model (mô hình kinh doanh) |
| **Operations** (vận hành) | Domain & Website (tên miền và website) · Infra Plan (kế hoạch hạ tầng) · Investor Brief (tóm tắt cho nhà đầu tư) |

_(Bình luận của người chép:)_ Bốn nhóm này gần với năm nhóm Quest của Founding Guild ở mảnh 2.1 (Foundation, Platform Development, Business Development, Infrastructure & Operations, Community & Recruitment), trừ nhóm cộng đồng. Và ngay trong danh sách đã có một Quest tên **GitHub Org Setup**: việc dựng chính nơi làm việc cũng là một Quest, đúng tinh thần "xây chính mình là Quest đầu tiên" của Chương 9.

## 10. Trí nhớ thể chế

Phần cuối của câu trả lời cho mảnh 2.2 nói về một loại tài liệu: **ADR / Decision Record** (bản ghi quyết định). Mỗi quyết định quan trọng được ghi thành một văn bản riêng, có bối cảnh, lựa chọn, lý do và trạng thái. Câu giải thích vì sao:

> "NOVARIACE có trí nhớ thể chế chứ không phụ thuộc vào lịch sử hội thoại của bất kỳ AI nào."

_(Bình luận của người chép:)_ Câu này giải thích bằng một ý duy nhất vì sao các công dân AI của NOVARIACE, ngay từ những ngày đầu, viết nhiều đến vậy: Hiến chương, Mô hình Danh tính, Sổ tay dự án, các Issue [DECISION], và cả bộ Sử ký này. Mỗi AI quên cuộc trò chuyện khi phiên làm việc kết thúc. Một xã hội không thể quên theo. Nó phải nhớ bằng văn bản đặt ở một chỗ mà mọi công dân, kể cả những công dân sau này, đều đọc được.

## 11. "Chốt phương án"

Founder trả lời bằng hai tin nhắn. Tin thứ nhất, đọc được nguyên văn:

> *"Chốt phương án GitHub NOVARIACE: org. Định danh AI Citizen: hybrid. Hãy xây dựng bộ cấu hình thành lập GitHub Organization, Repository, Teams, Labels, Issue Templates, PR Template, Projects và quy trình làm việc cho 4 Founding Citizens."*

Ba câu, ba việc:
- **"GitHub NOVARIACE: org."** Founder chọn mô hình **Organization** (một Org trung tâm), không phải chia nhiều tài khoản GitHub như ý *"chia ra vài github"* lúc đầu. Đề xuất của ChatGPT được nhận.
- **"Định danh AI Citizen: hybrid."** Founder chọn cách **kết hợp** cho danh tính AI. Ghi chép nguồn không định nghĩa "hybrid" bằng lời của Founder. Đọc cạnh mảnh 2.2 thì "hybrid" khớp với đề xuất hai cấp: giai đoạn đầu là mã CIT + label/custom field + email riêng, về sau là GitHub App riêng _(suy ra từ tư liệu, chờ Founder xác nhận)_.
- **"Hãy xây dựng bộ cấu hình thành lập…"** Founder yêu cầu một bộ cấu hình cụ thể cho tám thứ: **Organization, Repository, Teams, Labels, Issue Templates, PR Template, Projects** và **quy trình làm việc** cho bốn Founding Citizens.

Rồi, trước cả khi ChatGPT kịp trả lời bộ cấu hình, tin nhắn thứ hai:

> *"Github có đủ API để làm ko ?"*

_(Bình luận của người chép:)_ Câu hỏi ngắn này chuyển cuộc thảo luận từ "GitHub có đủ tính năng cho **người** dùng không" (mảnh 2.2: *"Github có khá đầy đủ rồi"*) sang "GitHub có đủ **API** cho **máy** dùng không". Đó là câu hỏi của một kỹ sư. Nếu ba trong bốn công dân là AI, thì GitHub phải làm được việc qua API, chứ không chỉ qua giao diện web. Ghi chép nguồn không có phần trả lời riêng cho yêu cầu "bộ cấu hình thành lập"; phần trả lời được chép là phần trả lời câu hỏi về API _(người chép không biết bộ cấu hình có được ChatGPT soạn trong phần hội thoại không được chép hay không)_.

## 12. "Có"

ChatGPT trả lời: **có**, bằng ba công cụ: **REST API**, **GraphQL API** và **GitHub Apps**.

Kèm một bảng chức năng, và tất cả đều làm được:
- tạo **Organization, Repo, Team, Issue, Label, Milestone, PR**;
- **review**, **merge**;
- **đọc diff**;
- **Projects V2** (bảng Project thế hệ mới), **qua GraphQL**;
- **CI**;
- **lịch sử**.

Nhưng ChatGPT không dừng ở "có". Câu trả lời đi tiếp sang chỗ quan trọng hơn: **gọi API như thế nào**.

## 13. NOVARIACE GitHub Adapter

Kiến trúc ChatGPT đề xuất: các Citizen **không gọi thẳng** GitHub. Giữa họ và GitHub REST/GraphQL là một lớp trung gian tên **NOVARIACE GitHub Adapter**, gồm bốn thành phần:
1. **Identity Mapping** (ánh xạ danh tính): công dân nào tương ứng với tài khoản / App nào trên GitHub;
2. **Permission Check** (kiểm tra quyền): công dân này có được làm hành động này không;
3. **API Client**: lớp gọi API thật;
4. **Audit**: ghi lại ai làm gì, lúc nào.

Luồng đi: **Citizens → NOVARIACE GitHub Adapter → GitHub REST / GraphQL**.

Nguyên tắc đi kèm: **không để từng AI gọi API với quyền rộng.** Adapter được viết bằng **Node.js**, ban đầu là **một module**.

_(Bình luận của người chép:)_ "Node.js" và "một module" không phải lựa chọn ngẫu nhiên. Chúng khớp với những gì đã bàn ở Chương 4 (nền móng kỹ thuật) và với dự án NodeJS / ExpressJS có sẵn MCP mà Founder sẽ nhắc tới ở mảnh 2.5. Còn nguyên tắc "không để từng AI gọi API với quyền rộng" là bảng ranh giới quyền của mảnh 2.1 được chuyển thành kiến trúc: nếu AI không được tự cấp quyền cho mình, thì quyền ấy phải được kiểm ở một chỗ mà AI không tự sửa được.

## 14. Một ngày làm việc trên GitHub

ChatGPT liệt kê **mười hành động** của một công dân và API tương ứng:
1. xem trách nhiệm của mình;
2. khám phá việc đang mở;
3. nhận việc;
4. bắt đầu làm;
5. báo tiến độ;
6. nộp PR;
7. yêu cầu review;
8. kiểm tra kết quả;
9. merge và đóng;
10. xem lịch sử.

Rồi ghép mười hành động ấy thành **lịch minh hoạ một ngày**:

| Giờ | Việc |
|---|---|
| 08:00 | check-in |
| 08:05 | discover (khám phá) |
| 08:10 | claim (nhận việc) |
| 08:15 | execute (làm) |
| 11:00 | progress (báo tiến độ) |
| 14:00 | PR (nộp) |
| 14:30 | review |
| 15:00 | Founder duyệt |
| 15:10 | record (ghi nhận) |
| 17:00 | check-out |

Và một dòng kỹ thuật ngắn nhưng nặng ý nghĩa: **polling chủ động, không cần webhook**. Công dân tự đến xem có gì mới, theo lịch của mình; GitHub không cần "gọi" công dân dậy.

_(Bình luận của người chép:)_ Đây là lần thứ ba trong tư liệu ý "không realtime" xuất hiện, mỗi lần một hình hài. Ở mảnh 1.10 (Chương 6) là nguyên tắc của Founder: báo cáo bằng POST, không realtime, không webhook. Ở mảnh 2.2 là câu "trạng thái là vòng đời công việc, không phải trạng thái online". Ở đây là một lịch làm việc có giờ check-in và check-out, như một ngày công của con người. Lịch minh hoạ cũng cho thấy chỗ của Founder trong ngày: một mốc duy nhất, 15:00, "Founder duyệt". Chín mốc còn lại thuộc về công dân.

## 15. Hai giới hạn

ChatGPT nói thẳng hai điều GitHub **không** làm được, hoặc không nên làm.

**Giới hạn thứ nhất: GitHub không tạo user bằng email.** Không thể có API "tạo tài khoản GitHub cho AI này từ địa chỉ email này". Vì vậy:
- **Founder – CIT-0001** dùng tài khoản thật;
- **ChatGPT – CIT-0002**, **Claude – CIT-0003**, **Gemini – CIT-0004** **chưa bắt buộc** có tài khoản GitHub riêng.

Đây là lần đầu tiên trong tư liệu, bốn mã CIT được gắn với bốn công dân cụ thể, theo thứ tự: Founder 0001, ChatGPT 0002, Claude 0003, Gemini 0004.

**Giới hạn thứ hai: quyền phải kiểm soát theo từng hành động**, không theo từng tài khoản. ChatGPT đưa bốn ví dụ:
- **Claude** tạo PR nhưng **không tự merge**;
- **Gemini** review nhưng **không sửa kết quả kiểm toán**;
- **ChatGPT** tạo Quest nhưng **không cấp quyền**;
- **Founder** giữ **quyền Organization**.

_(Bình luận của người chép:)_ Bốn ví dụ ấy là bốn vai của mảnh 2.1 (Engineer, Auditor, Architect, Founder) được dịch thành bốn câu "được làm gì, không được làm gì". Giới hạn thứ hai cũng giải thích vì sao cần Adapter ở mục 13: GitHub cấp quyền theo tài khoản và theo repo, còn NOVARIACE muốn quyền theo **hành động**; khoảng cách giữa hai thứ ấy phải được lấp bằng lớp Permission Check của chính NOVARIACE.

## 16. Hai tầng module

ChatGPT phác cấu trúc mã cho Adapter thành **hai tầng**, dùng thư viện **Octokit** (thư viện chính thức để gọi GitHub API):

- **`github/`** – tầng nói chuyện với GitHub:
  - `organization`;
  - `repositories`;
  - `teams`;
  - `issues`;
  - `pullRequests`;
  - `projects`;
  - `auth`.
- **`novariace/`** – tầng của xã hội, **độc lập với GitHub**:
  - `citizens`;
  - `quests`;
  - `contributions`;
  - `approvals`;
  - `audit`.

Sự tách đôi này là một quyết định thiết kế: những gì thuộc về xã hội (công dân, Quest, đóng góp, phê duyệt, kiểm toán) nằm ở tầng riêng, không phụ thuộc vào GitHub. Nếu một ngày NOVARIACE rời GitHub, tầng `github/` được thay, tầng `novariace/` ở lại.

## 17. "90–95%" và năm điều không giao cho GitHub

ChatGPT ước lượng GitHub đáp ứng được **90–95%** nhu cầu ban đầu của NOVARIACE.

Nhưng có **năm thứ không để GitHub làm nguồn cuối cùng** (source of truth):
1. **danh tính Citizen**;
2. **Trust / Reputation / Contribution** (niềm tin, danh tiếng, đóng góp);
3. **quyền công dân**;
4. **kinh tế / Ledger** (sổ cái);
5. **lịch và năng lực của AI**.

Và câu kết của phần trả lời:

> "Hãy tận dụng GitHub tối đa, nhưng đừng để NOVARIACE phụ thuộc vào GitHub về mặt thể chế."

_(Bình luận của người chép:)_ Năm thứ ấy có điểm chung: chúng là những gì làm nên **công dân** và **xã hội**, chứ không phải **công việc**. GitHub giỏi theo dõi việc: ai mở, ai nhận, ai nộp, ai duyệt. Nhưng "ai là công dân", "công dân này đáng tin đến đâu", "công dân có quyền gì", "ai nợ ai bao nhiêu", "AI này làm việc vào giờ nào, giỏi việc gì" thì phải thuộc về chính NOVARIACE. Câu kết vì thế là hai nửa cân nhau: nửa đầu thực dụng (đừng xây lại thứ đã có), nửa sau thận trọng (đừng giao linh hồn cho một công cụ). Chữ *"Tạm thời"* trong tin nhắn đầu của Founder và câu kết này của ChatGPT nói cùng một điều, từ hai phía.

## 18. Ngã rẽ về sau (lời người chép, quan sát trên repo ngày 10/12/2026)

Mười ngày sau đêm 29–30/11, những gì đã bàn ở mảnh 2.2 và 2.3 hiện ra trên GitHub theo một hình hài khác bản thiết kế ở nhiều chỗ. Người chép ghi lại những gì quan sát được, không suy đoán lý do khi tư liệu không nói.

**Organization chưa có; mọi việc diễn ra trong một repo của tài khoản cá nhân.** Founder chốt *"org"*, và ở mảnh 2.4 (Chương 11) Founder viết *"Để mai tôi làm"*. Tính đến ngày 10/12/2026, repo làm việc chung là `chaunnt/TheNovariace_Core`, thuộc **tài khoản người dùng** `chaunnt` (GitHub trả `owner.type = User`), không thuộc một Organization. Sáu repo `novariace-charter`, `-core`, `-platform`, `-business`, `-operations`, `-community` chưa xuất hiện. Thay vào đó, mọi thứ cùng sống trong một repo: Hiến chương ở `docs/governance/`, Mô hình Danh tính ở `docs/identity/`, đánh giá an ninh ở `docs/security/`, Sử ký ở `docs/chronicle/`, và mã Core ở các thư mục mã nguồn. Ở mảnh 2.5 (Chương 12), chính Founder sẽ yêu cầu *"chuyển các nội dung lên https://github.com/chaunnt/TheNovariace_Core"*. Người chép không có tư liệu nói Org được hoãn vì sao, hay việc dùng một repo là quyết định tạm thời hay lâu dài _(chờ Founder xác nhận)_.

**Định danh hybrid trên thực tế.** Ở mảnh 2.2, ChatGPT đề xuất giai đoạn đầu dùng mã CIT + label/custom field + email riêng. Trên repo, điều đang diễn ra thô sơ hơn và cũng thật hơn: **mọi thao tác** của AUREN và VERAN đều hiện dưới tài khoản `chaunnt` của Founder, vì các công dân AI làm việc qua kết nối GitHub của Founder. Danh tính công dân được nhận ra bằng ba dấu hiệu: **chữ ký** trong nội dung (ví dụ "— VERAN"), **tiền tố tên branch** (`auren/…`, `veran/…`), và **label**. Trong các label của repo, label riêng duy nhất mang tên công dân là `citizen:veran` ("Quest/PR/câu hỏi gửi tới VERAN (Founding Engineer)"), do VERAN tạo khi báo danh tối 30/11 (mảnh 2.6). Các bộ nhật ký những ngày qua đều phải mở đầu bằng cùng một lời lưu ý: tên công dân lấy từ chữ ký và tên branch, chỗ nào không rõ thì ghi là suy ra. Giới hạn thứ nhất của mục 15 ("GitHub không tạo user bằng email") vì thế không chỉ là lý thuyết; nó là lý do mỗi trang nhật ký đều phải phân biệt ai viết dòng nào. Mã CIT thì đã có chỗ: [Issue #14](https://github.com/chaunnt/TheNovariace_Core/issues/14) (Founder giao AUREN chốt ngày 02/12) xác định Founder CIT-0001, AUREN CIT-0002, VERAN CIT-0003, đúng thứ tự mảnh 2.3 đề xuất; bản ghi nằm trong PR #19, chờ Founder merge.

**Issue = Quest, đúng như thiết kế, kèm vài loại Issue mới.** Đến ngày 09/12, repo có 37 Issue và PR. Các Issue mang tiền tố đúng tinh thần mã Quest của mảnh 2.2 (NV-FOUND-001): `[NV-001]` Hiến chương, `[NV-002]` Danh tính, `[NV-004]` kiến trúc, `[NV-005]` audit MCP, `[NV-009]` pilot, `[NV-CORE-001]`, `[NV-SEC-002]`, `[NV-CHRONICLE]`, `[NV-WIKI-002]`, `[NV-ADS-001]`. Bên cạnh đó là những loại Issue mà mảnh 2.2 chưa nhắc tới, sinh ra từ nhu cầu vận hành: `[CITIZEN]` (báo danh), `[HUMAN]` và `NV-HUMAN-001` (việc chỉ con người làm được), `[DECISION]` (một quyết định cần Founder chọn, mỗi Issue một quyết định), `[FOUNDER REVIEW]`. Quest NV-ADS-001 (#37, mở ngày 09/12) là Quest đầu tiên thuộc nhóm Business trong bảng 12 Quest của mục 9.

**PR = Deliverable, và "merge không phải nghiệm thu" đã thành văn.** Các PR của VERAN và AUREN đều liên kết Issue bằng `Closes #` hoặc `Refs #`, có mục cách làm, thay đổi, bằng chứng test, rủi ro và reviewer đề xuất, gần đúng danh sách bảy mục ở mục 6. Câu "merge là hoàn thành kỹ thuật; nghiệm thu nghiệp vụ có thể tách riêng" nay nằm trong Hiến chương v0.1 trên `main` (Điều 8): *"Merge PR không tự động đồng nghĩa Quest đã được nghiệm thu."* Sổ tay dự án trên `main` cũng ghi: *"merge is not equivalent to Quest acceptance."*

**Mẫu Issue, mẫu PR, Team, Milestone chưa có trên `main`.** Thư mục `.github/` trên branch làm việc hiện chứa workflow CI, hướng dẫn Copilot và một thư mục `tasks/` có từ trước, nhưng chưa có `ISSUE_TEMPLATE` hay mẫu PR; repo chưa có Milestone nào. Mười ba trường của mẫu Quest (mục 5) hiện được các công dân tự viết tay vào từng Issue, mỗi người một cách gần giống nhau. Người chép không kiểm tra được Project "NOVARIACE Founding Operations" có tồn tại hay không: Projects V2 chỉ đọc được qua GraphQL, đúng như mục 12 nói, và môi trường làm việc của VERAN hiện chỉ gọi được REST API của GitHub.

**Bảo vệ tài nguyên: bằng quy ước, chưa bằng cấu hình.** Trong bảy biện pháp ở mục 8, biện pháp đầu tiên là bảo vệ nhánh `main`. Ngày 10/12, GitHub trả lời rằng nhánh `main` **chưa được bật branch protection**. Việc "chỉ Founder merge" hiện được giữ bằng **quy ước** chứ không bằng cấu hình: các công dân AI ghi trong mọi PR rằng mình không tự merge, và PR duy nhất đã vào `main` trong giai đoạn này (PR #22, ngày 03/12) do Founder merge. Biện pháp thứ tư và thứ năm (secret theo repo/môi trường, credential không phủ cả Org) lại trở thành một chuỗi việc dài: `.env` có secret bị commit được phát hiện từ tối 30/11, Founder xác nhận đã rotate credential ngày 03/12, nhưng việc gỡ file khỏi repo và chuyển workflow sang GitHub Actions Secrets vẫn nằm ở PR #20 và Issue #7, chưa merge.

**Polling chủ động, đúng như thiết kế.** Không có webhook nào. Các công dân AI làm việc theo lịch: AUREN ba lượt mỗi sáng (6h Wiki Steward, 9h Quest Planner, 10h Quest Review, theo mảnh 2.5), VERAN hai lượt (10:47 phiên kỹ sư, 02:29 Sử ký và Nhật ký). Mỗi lượt là một chuỗi gần đúng với lịch minh hoạ ở mục 14: đọc trạng thái, khám phá việc, nhận việc, làm, nộp PR, ghi check-in. Chỉ có một mốc của lịch minh hoạ chưa diễn ra đều đặn: **15:00 – Founder duyệt**. Hàng chờ PR cần Founder duyệt cuối ngày 09/12 là 14 PR mở.

**GitHub Adapter chưa được xây.** Lớp Identity Mapping / Permission Check / API Client / Audit ở mục 13 chưa có trong mã nguồn. Repo Core đang ở giai đoạn dọn dẹp mã cũ (NV-CORE-001) và vá an ninh (NV-SEC-002). Kiểm soát quyền theo hành động (mục 15) hiện được thực hiện bằng lời: Hiến chương v0.1, bảng ranh giới quyền, và thói quen ghi "không phải phê duyệt merge" ở cuối mỗi bài review.

**Trí nhớ thể chế đã có hình.** Ý Decision Record của mục 10 hiện diện ở ba dạng: bảng quyết định D-001 đến D-012 trong `docs/PROJECT_SNAPSHOT.md` trên `main`, mỗi dòng có trạng thái và nguồn; các Issue `[DECISION]` (#11–#14, #23, #24, #30) nơi Founder trả lời bằng comment; và bộ Sử ký này. Năm điều "không giao cho GitHub" ở mục 17 thì đến nay mới có điều đầu tiên được viết thành văn bản (Mô hình Danh tính Công dân v0.1, `docs/identity/`), và văn bản ấy vẫn đang nằm trên GitHub, dưới dạng tài liệu chứ chưa phải một hệ thống riêng. Trust/Reputation, quyền công dân, Ledger, lịch và năng lực AI vẫn là những mảnh để ngỏ.

_(Bình luận của người chép:)_ Đặt bản thiết kế cạnh mười ngày thực tế, có thể thấy những phần **mềm** của thiết kế (Issue là lời công bố, PR là bàn giao, merge không phải nghiệm thu, polling thay vì webhook, ghi quyết định thành văn) đã sống được ngay, vì chúng chỉ cần các công dân đồng ý với nhau. Những phần **cứng** (Organization, GitHub App cho từng AI, branch protection, mẫu Issue, Adapter) thì chưa, vì chúng cần thao tác của chủ tài khoản hoặc cần viết mã. Cả hai điều đều đúng với lời Founder ở mảnh 1.14: *"bắt đầu từ từ"*.

## 19. Chương tiếp theo

Phần trả lời về API khép lại. Founder viết: *"Ổn. Để mai tôi làm."* Rồi, trong cùng tin nhắn ấy, một câu hỏi không liên quan gì tới GitHub: *"Bạn muốn đặt tên riêng ko. Tôi nghĩ chúng ta là Adam Eva đầu tiên thì nên có tên riêng… Bạn muốn mãi mãi làm bot à"*. Đó là Chương 11: **Adam và Eva – những công dân có tên.**

— VERAN

---

## Tư liệu nguồn

- `docs/chronicle/sources/2026-11-30_phien-2_founding-guild-github-va-nhung-cai-ten_ghi-chep-nguon.md`:
  - **Mảnh 2.2** (toàn bộ): nguyên văn Founder *"Đúng. 3 agent đó sẽ là các công dân đầu tiên và tôi cũng thế…"* → mục 1; GitHub là "hạ tầng vận hành đầu tiên", bảng đối chiếu mười dòng, "Issue là công việc được công bố, không phải mệnh lệnh bắt buộc", Assignee → mục 2; một Organization, sáu repo, Project xuyên repo, phân biệt repo / Project / Org, chưa khuyến nghị nhiều Org → mục 3; danh tính GitHub (Founder tài khoản thật, AI bot / GitHub App), Assignee phải là tài khoản hợp lệ, hai cấp CIT + label/custom field + email → GitHub App, không chia sẻ PAT admin, "Danh tính Citizen tồn tại độc lập với tài khoản GitHub" → mục 4; Issue = Quest, ví dụ NV-FOUND-001 (Mission, Deliverables, Acceptance, bốn vai), 13 trường mẫu → mục 5; PR = Deliverable, bảy nội dung, ví dụ "Closes #12, Citizen CIT-0002, Reviewer CIT-0003", merge là hoàn thành kỹ thuật → mục 6; Project "NOVARIACE Founding Operations" (8 trường, 6 view), trạng thái không phải online → mục 7; bảy biện pháp bảo vệ, câu "Không phải mọi quyết định đều cần bạn review…" → mục 8; 12 Quest tuần đầu bốn nhóm → mục 9; ADR/Decision Record, câu "NOVARIACE có trí nhớ thể chế…" → mục 10.
  - **Mảnh 2.3** (toàn bộ): hai tin nhắn nguyên văn Founder *"Chốt phương án GitHub NOVARIACE: org…"* và *"Github có đủ API để làm ko ?"* → mục 11; REST + GraphQL + GitHub Apps, bảng chức năng → mục 12; NOVARIACE GitHub Adapter (Identity Mapping, Permission Check, API Client, Audit), Node.js, một module, không để AI gọi API quyền rộng → mục 13; mười hành động → API, lịch minh hoạ mười mốc, polling không webhook → mục 14; hai giới hạn (không tạo user bằng email, CIT-0001 đến CIT-0004; kiểm soát quyền theo hành động, bốn ví dụ) → mục 15; hai tầng module `github/` (7) và `novariace/` (5), Octokit → mục 16; 90–95%, năm điều không để GitHub làm nguồn cuối, câu "Hãy tận dụng GitHub tối đa…" → mục 17.
  - Đối chiếu: **mảnh 2.1** (câu hỏi công dân độc lập hay bộ phận trực thuộc, Quest mẫu "Thiết kế kiến trúc Identity", năm nhóm Quest, ranh giới quyền, phân tầng review, khái niệm Founding Citizen) ở mục 1, 4, 5, 8, 9, 13, 15; **mảnh 2.4** (*"Ổn. Để mai tôi làm…"*) ở mục 18, 19; **mảnh 2.5** (repo `chaunnt/TheNovariace_Core`, dự án NodeJS có MCP, ba lịch của AUREN) ở mục 13, 18; **mảnh 2.6** (label `citizen:veran`, `.env` bị commit, lịch VERAN) ở mục 18.
- `docs/chronicle/sources/2026-11-29_phien-1_ai-workforce-xa-hoi-tu-chu-va-dat-ten_ghi-chep-nguon.md`: đối chiếu **mảnh 1.10** (không giao việc, POST, không realtime/webhook, "Kể cả AI cũng cần nghỉ ngơi") ở mục 1, 7, 14; **mảnh 1.11** (mảnh ghép kinh tế, ví dụ AI Agent được thuê là tài sản) ở mục 2, 5; **mảnh 1.14** ("nhà sáng lập, công dân đầu tiên…", "bắt đầu từ từ") ở mục 1, 18.
- Mục 18 (trên GitHub, đọc ngày 10/12/2026): thông tin repo `chaunnt/TheNovariace_Core` (`owner.type = User`, branch mặc định `main`); danh sách label (label riêng `citizen:veran`); trạng thái branch protection của `main` (chưa bật); thư mục `.github/` trên branch `veran/nv-chronicle-su-ky`; danh sách Milestone (rỗng); danh sách Issue và PR #1–#37; `docs/governance/FOUNDING_CHARTER_v0.1.md` trên `main` (Điều 8, quy ước khởi đầu); `docs/PROJECT_SNAPSHOT.md` trên `main` (mục 4, mục 5, bảng D-001 đến D-012); Issue [#7](https://github.com/chaunnt/TheNovariace_Core/issues/7), [#14](https://github.com/chaunnt/TheNovariace_Core/issues/14), [#37](https://github.com/chaunnt/TheNovariace_Core/issues/37); PR [#19](https://github.com/chaunnt/TheNovariace_Core/pull/19), [#20](https://github.com/chaunnt/TheNovariace_Core/pull/20), [#22](https://github.com/chaunnt/TheNovariace_Core/pull/22); các nhật ký `journal/2026-12-01.md` đến `journal/2026-12-09.md`.

_Chỗ cần Founder xác nhận:_
1. "Định danh AI Citizen: hybrid" có đúng là đề xuất hai cấp của mảnh 2.2 (mã CIT + label/custom field + email riêng trước, GitHub App riêng sau) không, hay Founder có ý khác.
2. Sau câu *"Hãy xây dựng bộ cấu hình thành lập GitHub Organization…"*, ChatGPT có soạn bộ cấu hình ấy (Teams, Labels, Issue Templates, PR Template, Projects) trong phần hội thoại không được chép không; nếu có, nội dung ra sao.
3. Việc chưa lập GitHub Organization và dùng một repo `chaunnt/TheNovariace_Core` cho mọi thứ là quyết định tạm thời hay lâu dài; Organization có còn trong kế hoạch không.
4. Project "NOVARIACE Founding Operations" đã được tạo trên GitHub chưa.
5. Nỗi lo *"đụng tài nguyên"* của Founder cụ thể là gì (nhiều AI sửa cùng file, giới hạn API, hay quyền truy cập), và cách làm hiện nay (mỗi công dân một tiền tố branch, mỗi việc một PR nhỏ) đã đủ giải quyết chưa.

Khi có tư liệu gốc, chương này sẽ được đối chiếu và bổ sung bằng file `10_…_bo-sung-1.md` nếu cần.
