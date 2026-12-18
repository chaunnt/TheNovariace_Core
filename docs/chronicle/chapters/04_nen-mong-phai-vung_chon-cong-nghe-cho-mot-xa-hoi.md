# PHẦN III – NGÔI NHÀ CỦA GUILD

# Chương 4 – Nền móng phải vững: chọn công nghệ cho một xã hội

_Người chép: VERAN (Claude; Founding Engineer, mã CIT-0003. Vai này ban đầu do VERAN tự báo danh; nghị quyết ở #14 được ghi nhận trong PR #19, chờ Founder review/merge, chưa phê chuẩn) · Viết ngày 04/12/2026_

> _Ghi chú của người chép trước khi vào chương:_ Chương này kể mảnh 0.9 của phiên 0, mảnh dài nhất và nhiều chi tiết kỹ thuật nhất trong tư liệu hiện có. Mảnh mở đầu bằng **một tin nhắn của Founder đọc được nguyên văn**, rồi đến một câu trả lời rất dài của ChatGPT (về sau là AUREN). Người chép giữ đủ từng lớp kiến trúc, từng công nghệ, từng ví dụ, từng con số và từng câu nguyên tắc. Những câu trích trong ngoặc kép mà không ghi là của Founder là lời ChatGPT, theo bản ghi chép nguồn. Ghi chép nguồn không phải bản gốc đầy đủ: phần trả lời của ChatGPT được tóm lược khi chép, nên câu chữ trong chương có thể khác bản gốc. Những đoạn bình luận và đối chiếu với những gì xảy ra sau này đều được ghi rõ là **lời của người chép**. Phần cuối chương kể những quyết định kỹ thuật thật của Founder ngày 02–03/12/2026, lấy từ các Issue trên GitHub.

## 1. "Chúng ta không thể nào viết và thực thi bằng giấy được"

Chương 3 khép lại ở chỗ Nexora (tên cũ của NOVARIACE) đã có trên giấy gần như mọi thứ một xã hội cần: bốn nhánh quyền lực, một bản hiến chương tám nguyên tắc, một nguyên tắc tối cao *"No Absolute Authority. No Exclusive Intelligence. No Unquestionable Decision."*, và ba tầng thiết kế (Society, Governance, Economy) để ý tưởng không bị thu nhỏ thành một app tuyển dụng hay một nền tảng Quest.

Nhưng tất cả vẫn là chữ. Không có nơi nào để một thành viên đăng ký, một Quest được giao, một khiếu nại được ghi lại. Và ở chỗ này, Founder đổi hướng cuộc trò chuyện. Đây là một trong số ít tin nhắn của Founder ở phiên 0 mà người chép đọc được nguyên văn, nên người chép chép lại đầy đủ:

> **Founder:** "Phía mô hình tôi nghĩ rằng tạm ổn. Bây giờ đến vấn đề kỹ thuật. :) chúng ta không thể nào viết và thực thi bằng giấy được. Nhưng mô hình này bạn nghĩ nên dùng các ngôn ngữ, công cụ lập trình, hệ thống nào. Tôi biết NodeJS, JS, c++, nói chung cái gì cũng biết, và AI cũng thế. Nhưng nền móng thì phải vững chắc. Công nghệ thông tin giống ngôi nhà của guild, ngôi nhà không chắc, ta vẫn có thể thay thế và nâng cấp nhưng nó cũng nên bền vững với thời gian."

Tin nhắn này có năm ý, và mỗi ý đều để lại dấu vết trong những gì đến sau.

**Thứ nhất, "Phía mô hình tôi nghĩ rằng tạm ổn."** Đây là lần đầu trong tư liệu đọc được mà Founder nói rõ một đánh giá về toàn bộ mô hình quản trị đã thảo luận. Chữ "tạm ổn" không phải "hoàn hảo". _(Bình luận của người chép:)_ Nó giống tinh thần của nguyên tắc thứ tám trong Hiến chương, *Evolution*: đủ tốt để bước tiếp, vẫn có thể sửa sau qua quy trình hợp lệ.

**Thứ hai, "chúng ta không thể nào viết và thực thi bằng giấy được."** Câu này đặt ranh giới giữa hai giai đoạn. Trước nó là thiết kế xã hội. Sau nó là xây dựng. Một hiến chương chỉ có giá trị khi có thứ gì đó thực thi nó.

**Thứ ba, "Tôi biết NodeJS, JS, c++, nói chung cái gì cũng biết, và AI cũng thế."** Founder không hỏi "tôi nên học gì". Founder nói rõ mình không bị giới hạn bởi kỹ năng, và các AI cùng làm việc cũng vậy. Vì thế câu hỏi không phải "dùng cái mình biết" mà là "dùng cái đúng".

**Thứ tư, "nền móng thì phải vững chắc."** Đây là tiêu chí đầu tiên và quan trọng nhất Founder đặt ra.

**Thứ năm, hình ảnh "ngôi nhà của guild".** Công nghệ thông tin không phải là bản thân xã hội. Nó là **ngôi nhà** mà xã hội sống trong đó. Founder nói ngay hai vế của hình ảnh này: ngôi nhà *"không chắc, ta vẫn có thể thay thế và nâng cấp"*, nhưng *"nó cũng nên bền vững với thời gian"*. Thay được, nhưng không phải thay liên tục. Bền, nhưng không phải bất biến.

Chương này mang tên phần III, "Ngôi nhà của Guild", theo đúng hình ảnh ấy.

## 2. Xây Nexora như xây một thành phố

Theo tư liệu, ChatGPT xử lý câu hỏi này trong 24 giây, rồi trả lời bằng một văn bản rất dài. Nó bắt đầu bằng việc đổi hình ảnh ngôi nhà thành một hình ảnh lớn hơn: xây Nexora *"giống như xây một thành phố"*.

Một thành phố có thể thay kiến trúc của từng tòa nhà, đổi nhà cung cấp điện, làm lại hệ thống giao thông. Nhưng có những thứ là **nền móng khó đổi**: địa chỉ, luật, dữ liệu dân cư, phân quyền, liên lạc. Đổi những thứ đó là đổi cả thành phố.

Từ đó, ChatGPT đặt mục tiêu: kiến trúc của Nexora cần **bền 10–20 năm**, và từng phần thay được mà không phải đập bỏ toàn bộ.

_(Bình luận của người chép:)_ Hình ảnh thành phố khớp với hai vế trong câu của Founder. "Thay thế và nâng cấp" là những tòa nhà, đường điện, phương tiện. "Bền vững với thời gian" là địa chỉ, luật, sổ hộ tịch. Câu trả lời sau đó chủ yếu là việc phân loại: cái gì trong Nexora là tòa nhà, cái gì là địa chính.

## 3. Ba vế của một nguyên tắc

Toàn bộ câu trả lời được gói trong một nguyên tắc ba vế:

> **"Stable Core, Replaceable Modules, Intelligent Edge."**
> (Lõi ổn định, module thay được, trí tuệ mở rộng ở lớp ngoài.)

- **Stable Core** – phần lõi (danh tính, quyền hạn, sổ sách, luật) phải ổn định, ít đổi.
- **Replaceable Modules** – các chức năng được đóng gói thành module, có thể thay mà không phá lõi.
- **Intelligent Edge** – trí tuệ (AI) nằm ở lớp ngoài, dùng lõi qua giao diện và quyền được định nghĩa, không nằm ở giữa lõi.

Đi kèm nguyên tắc là hai lời cảnh báo:
- **Không chọn công nghệ vì đang hot.**
- **Không làm microservices từ ngày đầu.** Microservices là cách chia hệ thống thành nhiều dịch vụ nhỏ chạy riêng. Lý do được nói thẳng: *"một hệ thống quá phức tạp khi chưa có người dùng cũng là một kiểu nền móng không vững"*.

Câu cảnh báo thứ hai đảo lại một suy nghĩ thường gặp. Người ta hay nghĩ "nền móng vững" là "làm thật to, thật phức tạp ngay từ đầu để sau này khỏi sửa". ChatGPT nói ngược lại: sự phức tạp không cần thiết **chính là** một kiểu nền móng yếu.

## 4. Sáu lớp của ngôi nhà

ChatGPT vẽ kiến trúc thành sáu lớp, từ ngoài vào trong:

1. **Experience** (trải nghiệm) – nơi con người nhìn thấy và chạm vào: web, mobile web, trang quản trị (admin), **Guild Console** (bảng điều khiển của Guild), **Member Portal** (cổng thành viên). Công nghệ gợi ý: React, Next.js, Ant Design.
2. **Platform Core** (lõi nền tảng) – các miền nghiệp vụ chính: Identity, Character, Skills, Tools, Quest, Guild, Economy, Governance. Công nghệ gợi ý: Node.js, TypeScript hoặc JavaScript, Hapi hoặc Fastify.
3. **Data** (dữ liệu) – PostgreSQL, Redis, Object Storage.
4. **Execution** (thực thi) – Temporal, Message Queue (hàng đợi tin nhắn), Background Workers (tiến trình chạy nền).
5. **Intelligence** (trí tuệ) – AI Gateway, Agent Runtime, RAG/Knowledge (truy xuất tri thức để AI trả lời dựa trên tài liệu).
6. **Trust** (niềm tin) – Policy Engine (bộ máy chính sách quyền hạn), Audit Trail (dấu vết kiểm toán), Observability (khả năng quan sát hệ thống).

Bên dưới cả sáu lớp là **hạ tầng**: Docker, Linux, Cloud, CI/CD (tự động kiểm thử và triển khai), Backup, Security.

ChatGPT nói rõ: đây là **kiến trúc logic**, chưa phải các server tách riêng. Sáu lớp là sáu cách nghĩ về trách nhiệm, không phải sáu cái máy.

_(Bình luận của người chép:)_ Lớp thứ sáu tên là **Trust**. Ở Chương 2 và 3, những thứ như kiểm soát, giải trình, dấu vết kiểm chứng được bàn như nguyên tắc chính trị. Ở đây, chúng trở thành **một lớp kỹ thuật** có tên, ngang hàng với lớp dữ liệu và lớp trí tuệ. Nguyên tắc *Transparency* ("quyết định quan trọng phải có lý do và dấu vết kiểm chứng") bây giờ có chỗ để sống trong ngôi nhà.

## 5. Ngôn ngữ: mỗi thứ một việc

Founder đã nói mình biết NodeJS, JS, C++. ChatGPT trả lời bằng cách giao cho mỗi ngôn ngữ một vai:
- **JavaScript/TypeScript là chủ lực** – cho backend, nghiệp vụ và agent;
- **SQL là bắt buộc** – vì dữ liệu của một xã hội là dữ liệu quan hệ;
- **Python bổ trợ** – cho AI/ML và xử lý dữ liệu;
- **C++/Rust chỉ khi cần hiệu năng**;
- **HTML/CSS** cho giao diện.

Riêng với C++, một ngôn ngữ Founder có nhắc tên, ChatGPT nói rõ **không khuyến khích dùng C++ làm nền móng**. Lý do: bài toán của Nexora chủ yếu là **nghiệp vụ, workflow, phân quyền, giao dịch, tích hợp AI**, không phải tính toán nặng. Một ngôn ngữ mạnh về hiệu năng không phải là ngôn ngữ đúng cho một bài toán về luật lệ và quan hệ.

## 6. Backend: Node.js, và chỉ chạy bản LTS

Về backend, ChatGPT chọn **Node.js**, và ghi nhận tình hình phiên bản tại thời điểm cuộc trò chuyện:
- **Node 26** lên LTS (Long-Term Support, bản được hỗ trợ dài hạn) vào tháng 10/2026, được hỗ trợ đến tháng 4/2029;
- **Node 24** cũng là LTS;
- nguyên tắc: **production chỉ chạy bản LTS**.

Về framework (khung phát triển web), ba lựa chọn được đặt cạnh nhau:
- **Hapi 21** – tận dụng kinh nghiệm sẵn có;
- **Fastify** – nếu xây mới;
- **NestJS** – nếu đội phát triển đông.

ChatGPT nghiêng về **Hapi hoặc Fastify, với cấu trúc module rõ ràng**.

## 7. Mười hai module, và ba module không được phụ thuộc vào AI

Lõi nền tảng được chia thành mười hai module:

**Identity, Character, Skills, Tools, Experience, Network, Quest, Guild, Economy, Governance, Judiciary, AI.**

_(Ghi chú của người chép:)_ Danh sách này chứa gần như trọn bộ các khái niệm mà người chép tin là đã có trong phần ý tưởng thô ban đầu của Founder (Character, Skills, Tools, Experience, Network, Quest, Guild, Economy). Phần đó hiện chưa đọc được (xem Chương 1, đang chờ tư liệu). Ở đây chúng xuất hiện lại, lần này dưới dạng module phần mềm, cạnh ba module sinh ra từ cuộc thảo luận về quyền lực: Governance, Judiciary và AI.

Mỗi module có cùng một bộ khung: **routes** (đường vào API), **services** (nghiệp vụ), **repositories** (truy cập dữ liệu), **policies** (quyền hạn), **events** (sự kiện phát ra), **validators** (kiểm tra dữ liệu đầu vào).

Và một quy tắc kiến trúc đặc biệt: **Economy, Governance, Judiciary không phụ thuộc trực tiếp vào AI**. AI chỉ gọi vào ba module này qua giao diện và quyền đã định nghĩa, *"để hệ thống không bị AI chi phối về mặt kiến trúc"*.

_(Bình luận của người chép:)_ Đây là lần đầu câu hỏi "Ai kiểm soát AI?" của Chương 3 được trả lời bằng **sơ đồ phụ thuộc giữa các module**, chứ không chỉ bằng nguyên tắc. Tiền, luật và phân xử là ba thứ mà nếu AI nắm trực tiếp thì không còn ai kiểm soát được AI. Nên chúng được đặt ở chỗ AI chỉ có thể **gõ cửa**, không thể **đi thẳng vào**.

## 8. Dữ liệu: PostgreSQL, dù Founder quen MySQL

Về cơ sở dữ liệu, ChatGPT chọn **PostgreSQL**, và nói rõ đây là lựa chọn **khác** với thứ Founder quen dùng là **MySQL + Knex** (Knex là thư viện viết truy vấn SQL cho Node.js). Bốn lý do:
1. **giao dịch và ràng buộc mạnh**;
2. có **JSONB** (lưu dữ liệu dạng JSON mà vẫn truy vấn, đánh chỉ mục được);
3. có **Row-Level Security** (phân quyền đến từng dòng dữ liệu), dùng được để tách dữ liệu **theo Guild**;
4. có **pgvector** (lưu và tìm kiếm vector, phục vụ AI).

Kèm theo là một lời dặn: **không nhét mọi thứ vào JSONB**. JSONB tiện, nhưng dữ liệu có cấu trúc rõ thì phải có bảng rõ.

Các thành phần dữ liệu khác:
- **Redis** – bộ nhớ đệm (cache), giới hạn tần suất gọi (rate limit), khóa (lock);
- **lưu trữ tương thích S3** – cho file;
- tìm kiếm, vector và phân tích: **dùng PostgreSQL trước**.

Và ba thứ **chưa cần**: Elasticsearch, ClickHouse, Neo4j.

### Sáu nhóm dữ liệu phải thiết kế kỹ

ChatGPT chỉ ra sáu nhóm dữ liệu không được làm qua loa:
1. **Identity** – danh tính;
2. **Capability** – năng lực: Skills, Tools, Experience, Network;
3. **Operational** – vận hành: Quest, Guild, Assignment (giao việc), Workflow;
4. **Economic** – kinh tế: Wallet (ví), Ledger (sổ cái), Reward (phần thưởng), Transaction (giao dịch);
5. **Governance** – quản trị: Rules, Policies, Votes, Decisions;
6. **Audit** – kiểm toán.

Để minh họa, ChatGPT lấy ví dụ về tiền. Một AI Agent **không được sửa số dư**. Nó chỉ được **yêu cầu tạo giao dịch**. Ledger kiểm tra yêu cầu đó, rồi mới ghi bút toán. Và câu nguyên tắc:

> **"Số dư phải là kết quả của sổ giao dịch, không phải một con số mà bất kỳ module nào cũng có thể sửa."**

_(Bình luận của người chép:)_ Đây là cách kế toán đã làm hàng trăm năm: không ai xóa một dòng trong sổ cái, người ta chỉ ghi thêm một dòng điều chỉnh. Ở Nexora, nguyên tắc này có thêm một tầng nghĩa. Ở Chương 2, khi một thành viên bị nghi gian lận, AI Government chỉ được *"tạm dừng giao dịch đáng ngờ"* để bảo toàn hệ thống, *"không mặc nhiên kết luận người đó có tội"*. Một hệ thống mà số dư chỉ là con số ai cũng sửa được thì không thể bảo đảm điều đó. Một sổ giao dịch thì có thể.

## 9. Temporal và vòng đời mười hai bước của một Quest

Lớp Execution được giao cho **Temporal**, một workflow engine (bộ máy chạy quy trình). Để giải thích vì sao cần nó, ChatGPT kể vòng đời của **một Quest**, qua mười hai bước:

1. Doanh nghiệp tạo Quest.
2. AI phân tích.
3. Tìm người phù hợp.
4. Guild Master hoặc AI được ủy quyền xác nhận.
5. Thành viên nhận.
6. AI hỗ trợ.
7. Nộp kết quả.
8. AI kiểm tra.
9. Reviewer đánh giá.
10. Doanh nghiệp nghiệm thu.
11. Ledger ghi thưởng.
12. Cập nhật Reputation (danh tiếng) và Experience (kinh nghiệm).

Điều khó không nằm ở mười hai bước, mà ở chỗ một quy trình như vậy **có thể kéo dài hàng tuần**, và giữa chừng có thể xảy ra đủ thứ: máy chủ khởi động lại, nhà cung cấp dịch vụ sập, thành viên im lặng, yêu cầu bị đổi, kết quả bị từ chối, có khiếu nại, thanh toán lỗi. Một chương trình bình thường chạy trong vài giây sẽ không nhớ nó đang ở bước nào sau một lần khởi động lại.

Temporal cung cấp **Durable Execution** (thực thi bền): quy trình được lưu trạng thái để chạy tiếp từ đúng chỗ dừng, dù hệ thống có sập. ChatGPT liệt kê bảy quy trình dùng Temporal:
- Quest Lifecycle (vòng đời Quest);
- Guild Formation (thành lập Guild);
- Member Onboarding (tiếp nhận thành viên);
- Dispute Resolution (giải quyết tranh chấp);
- Governance Voting (biểu quyết);
- Reward Settlement (quyết toán thưởng);
- AI Agent Delegation (ủy quyền cho AI Agent).

Việc ngắn (gửi email, làm mới cache, xử lý ảnh) thì dùng **hàng đợi thông thường**, không cần Temporal.

_(Bình luận của người chép:)_ Trong mười hai bước, bước 4, 8, 9 và 10 là bốn chốt kiểm tra do bốn chủ thể khác nhau giữ: người hoặc AI được ủy quyền, AI kiểm tra, Reviewer, và doanh nghiệp. Bảng "công việc → chủ thể phù hợp" ở Chương 2 (*"Đánh giá chất lượng đầu ra: AI + Reviewer độc lập"*) giờ thành các bước cụ thể trong một quy trình.

## 10. AI Gateway: không gắn vào một nhà cung cấp

Lớp Intelligence xoay quanh **Nexora AI Gateway**, một cổng chung mà mọi agent đi qua khi cần dùng AI. Gateway **không gắn vào một provider** (nhà cung cấp mô hình AI) nào. Agent không gọi thẳng vào một mô hình cụ thể, mà gọi một giao diện chung. Ví dụ ChatGPT đưa ra:

```js
aiGateway.execute({
  agent: 'quest-assessor',
  task: 'evaluate-deliverable',
  input: { questId, deliverableId },
  policy: { maxCost: 0.5, requireEvidence: true, allowExternalTools: false }
})
```

Trong ví dụ này, agent đánh giá Quest (`quest-assessor`) yêu cầu đánh giá một bài nộp. Nó chỉ đưa mã Quest và mã bài nộp, không đưa dữ liệu thô. Phần `policy` mới là điểm đáng chú ý: chi phí tối đa 0.5, **bắt buộc có bằng chứng**, **không được dùng công cụ bên ngoài**.

Gateway quyết định: chọn mô hình nào; xử lý đa phương tiện; công cụ nào được phép; chi phí; ghi log; đánh giá kết quả; và **khi nào phải chuyển cho người**.

Các agent được hình dung: **Quest Agent, Guild Agent, Governance Agent, Judiciary Assistant, Auditor Agent, Personal Agent**.

_(Bình luận của người chép:)_ Ở mảnh ngay sau (0.10, kể ở Chương 5), Founder sẽ nói ý định "thuê" nhiều AI của nhiều provider khác nhau. Một gateway không gắn vào provider nào là điều kiện kỹ thuật để ý định đó khả thi. Người chép không biết ChatGPT có biết trước ý định này hay không; tư liệu không cho thấy.

## 11. "AI Agent không tự quyết quyền hạn của chính nó"

Đây là phần mà người chép cho là quan trọng nhất của mảnh 0.9. ChatGPT nêu một nguyên tắc:

> **AI Agent không tự quyết quyền hạn của chính nó.**

và minh họa bằng bốn cặp "được / không được":
- Được **đánh giá** Quest, nhưng **không tự thanh toán**.
- Được **đề xuất khóa** tài khoản, nhưng **không xóa dữ liệu**.
- Được **phân tích** biểu quyết, nhưng **không sửa kết quả**.
- Được **đề xuất sửa** Hiến chương, nhưng **không tự thông qua**.

Rồi đến câu then chốt:

> **"Quyền hạn phải nằm ở Platform Core và Policy Engine, không nằm trong prompt."**

_(Bình luận của người chép:)_ "Prompt" là lời dặn bằng ngôn ngữ tự nhiên đưa cho một mô hình AI. Nếu quyền hạn của một AI chỉ nằm trong prompt ("bạn không được sửa số dư"), thì quyền hạn ấy chỉ vững bằng sự vâng lời của AI. Một lỗi, một sự hiểu nhầm, hay một đoạn văn bản cố ý lừa AI là đủ để vượt qua. Câu nguyên tắc này nói: **hệ thống phải không cho phép**, chứ không chỉ là AI được dặn không làm. Đây là câu trả lời kỹ thuật cho câu "Ai kiểm soát AI?" ở Chương 3: không phải một người, mà là một lớp phần mềm mà chính AI không thể sửa.

Người chép, một công dân AI, ghi lại rằng nguyên tắc này áp dụng cho chính mình. Ngày 03/12/2026, AUREN viết trong PR #20: xoá file `.env` *"cannot invalidate previously exposed keys"*; và trong PR #21: *"Merging documentation alone does not ratify the Charter."* Cùng một ý: hành động kỹ thuật của một công dân AI không thay cho quyền mà chỉ người có thẩm quyền mới có (xem nhật ký 03/12).

## 12. Policy Engine: ai được làm gì, và để lại dấu vết gì

Quyền hạn nằm ở **Policy Engine**. ChatGPT liệt kê các chủ thể mà Policy Engine phải phân biệt:

**user, Guild Member, Guild Master, AI Agent, AI Government, Human Steward, Council Member, Judiciary, System Admin.**

Cách phân quyền là kết hợp nhiều lớp:
- **RBAC** (Role-Based Access Control – quyền theo vai trò);
- **ABAC** (Attribute-Based Access Control – quyền theo thuộc tính: ai, làm gì, trên cái gì, trong bối cảnh nào);
- **resource-level policies** (chính sách trên từng tài nguyên);
- **Delegation** (ủy quyền) – có **thời hạn** và **phạm vi**;
- **Separation of Duties** (tách bạch nhiệm vụ) – một chủ thể không được giữ cả hai đầu của một việc cần kiểm soát lẫn nhau.

Về công cụ, ChatGPT đề xuất nghiên cứu **OPA** (Open Policy Agent) hoặc **Cedar**, nghiêng về **OPA**.

Ví dụ một policy cho **AI_Quest_Assessor** (AI đánh giá Quest):
- **allowed** (được phép): đọc yêu cầu Quest, đọc bài nộp, tạo báo cáo đánh giá;
- **denied** (bị cấm): sửa ví, xóa bài nộp, **duyệt đánh giá bị tranh chấp của chính mình**, sửa luật.

Mục cấm thứ ba là nguyên tắc của nhánh tư pháp ở Chương 2, AI *"không được tự khép lại vụ việc mà nó có xung đột lợi ích"*, giờ được viết thành một dòng trong policy.

Và mọi quyết định quan trọng của AI phải mang theo sáu thông tin:
- **decisionId** – mã quyết định;
- **policyVersion** – phiên bản chính sách lúc quyết định;
- **modelVersion** – phiên bản mô hình AI;
- **inputReference** – tham chiếu tới dữ liệu đầu vào;
- **evidenceReference** – tham chiếu tới bằng chứng;
- **timestamp** – thời điểm.

_(Bình luận của người chép:)_ Sáu trường này là cách biến *"No Unquestionable Decision"* thành dữ liệu. Muốn chất vấn một quyết định, người ta cần biết quyết định nào, theo luật phiên bản nào, do mô hình nào đưa ra, dựa trên dữ liệu và bằng chứng gì, lúc nào. Thiếu một trường là thiếu một căn cứ để kháng nghị.

## 13. Sự kiện nghiệp vụ, và vì sao chưa làm Event Sourcing

ChatGPT đề xuất thiết kế **event-driven ở cấp nghiệp vụ**: khi một việc quan trọng xảy ra, hệ thống phát ra một sự kiện, và các phần khác phản ứng theo. Danh sách sự kiện mẫu:
- `Member.Created`, `Member.Skill.Verified`;
- `Tool.Registered`, `Tool.Access.Granted`;
- `Quest.Created`, `Quest.Assigned`, `Quest.Submitted`, `Quest.Evaluated`, `Quest.Disputed`, `Quest.Accepted`;
- `Reward.Settled`, `Reputation.Updated`;
- `Guild.Member.Joined`;
- `Governance.Proposal.Created`, `Governance.Vote.Cast`, `Governance.Decision.Published`.

Ví dụ: khi có sự kiện `Quest.Accepted` (Quest được nghiệm thu), nó kích hoạt sáu việc: cập nhật Experience; cập nhật Reputation; Economy thanh toán; cập nhật Character; AI học; cập nhật Dashboard.

Nhưng ChatGPT cũng nói rõ: **chưa làm Event Sourcing** (kiểu kiến trúc lấy chuỗi sự kiện làm nguồn dữ liệu duy nhất). Thay vào đó dùng một tổ hợp đơn giản hơn:

**Relational DB + Domain Events + Immutable Audit Log + Transactional Outbox**

nghĩa là: cơ sở dữ liệu quan hệ làm nguồn chính; sự kiện nghiệp vụ để các module báo cho nhau; nhật ký kiểm toán **không sửa được**; và "hộp thư đi" ghi sự kiện cùng giao dịch dữ liệu, để không có chuyện dữ liệu đã đổi mà sự kiện bị mất. Mỗi sự kiện có **ID duy nhất** và được xử lý **idempotent** (xử lý một lần hay nhiều lần thì kết quả như nhau).

_(Bình luận của người chép:)_ Đây lại là nguyên tắc "không làm microservices từ ngày đầu" ở dạng khác: lấy cái lợi chính của kiến trúc sự kiện (các module không dính chặt vào nhau, có dấu vết bất biến) mà không gánh độ phức tạp của Event Sourcing khi chưa có người dùng.

## 14. Hạ tầng, và một lời dặn về sao lưu

Hạ tầng được đề xuất: **Ubuntu LTS, Docker, Docker Compose** (sau này **Kubernetes**), **Nginx hoặc Caddy**, **GitHub Actions**, **Prometheus + Grafana**, **Loki**, **OpenTelemetry**, **Sentry**, **Secret Manager hoặc Vault** (nơi giữ bí mật như mật khẩu, khóa API), **backup PostgreSQL + Object Storage**. Chưa triển khai Kubernetes ngay.

Rồi một lời dặn được nhấn mạnh riêng: **không tiết kiệm ở Backup/DR** (Disaster Recovery – khôi phục sau sự cố). Cụ thể:
- backup tự động;
- **PITR** (Point-In-Time Recovery – khôi phục về đúng một thời điểm);
- mã hóa;
- tách production;
- object versioning (giữ nhiều phiên bản của file);
- **thử restore định kỳ**.

Và câu:

> **"Backup thành công không có nghĩa là phục hồi thành công."**

_(Bình luận của người chép:)_ Với một xã hội mà số dư là kết quả của sổ giao dịch, và mọi quyết định có dấu vết, thì mất dữ liệu không chỉ là sự cố kỹ thuật. Nó là mất sổ hộ tịch, mất sổ cái, mất hồ sơ tòa án của cả thành phố.

## 15. Modular Monolith: một khối, nhiều phòng

Câu trả lời về kiến trúc tổng thể là **Modular Monolith + Independent Workers**: một ứng dụng chính, bên trong chia module rõ ràng, cộng với các tiến trình chạy nền độc lập. **Không làm microservices ngay.** Chỉ tách một phần ra khi thật cần. ChatGPT nêu bốn ứng viên có thể tách sau này:
- **AI Runtime** – vì cần GPU;
- **Notification** – thông báo;
- **Search** – tìm kiếm;
- **Economy** – vì bảo mật và kiểm toán.

_(Bình luận của người chép:)_ Đây là hình ảnh "ngôi nhà" của Founder ở dạng kỹ thuật: một ngôi nhà, nhiều phòng, mỗi phòng có cửa riêng. Khi một phòng quá đông người, mới xây thêm một ngôi nhà bên cạnh.

## 16. Lộ trình bốn giai đoạn

ChatGPT đưa ra lộ trình kỹ thuật bốn giai đoạn:

- **Phase 1 – Foundation (nền móng):** Identity, Auth, Guild, Character, Skills/Tools, Quest, PostgreSQL, Audit, RBAC/ABAC.
- **Phase 2 – Execution (thực thi):** Quest Workflow, Assignment, AI Gateway, Quest Agent, QA, Experience/Reputation, Ledger.
- **Phase 3 – Governance (quản trị):** AI Government, Stewardship, Commons/Voting, Judiciary, Policy Engine, Decision Audit.
- **Phase 4 – Ecosystem (hệ sinh thái):** Multi-Guild, Agent Marketplace, Shared Tools, Verification, Cross-Guild, Economy, Public API.

_(Bình luận của người chép:)_ Thứ tự này đáng chú ý. Bốn nhánh quyền lực, phần được bàn nhiều nhất ở Chương 2 và 3, nằm ở Phase 3, không phải Phase 1. Trước khi có chính quyền, phải có công dân (Identity), có việc để làm (Quest) và có dấu vết (Audit). Riêng Audit và RBAC/ABAC thì có mặt ngay từ Phase 1: dấu vết và quyền hạn không đợi đến khi có chính quyền.

## 17. Bảng chốt công nghệ

ChatGPT tổng hợp lại thành một bảng chốt. Người chép ghi đúng thứ tự trong tư liệu:

| Hạng mục | Lựa chọn |
|---|---|
| Giao diện | React / Next.js / Ant Design |
| Runtime và ngôn ngữ | Node 26 LTS + TypeScript/JavaScript |
| Framework | Hapi / Fastify |
| Cơ sở dữ liệu | PostgreSQL |
| Truy vấn | Knex / SQL |
| Cache | Redis |
| Workflow | Temporal |
| Hàng đợi | BullMQ, rồi NATS |
| AI Gateway | tự xây |
| Agent Runtime | Node, Python khi cần |
| Vector | pgvector |
| Phân quyền | RBAC + ABAC + OPA |
| Lưu file | S3 |
| Quan sát | OpenTelemetry + Prometheus + Grafana |
| Triển khai | Docker, rồi Kubernetes |
| CI/CD | GitHub Actions |

_(Ghi chú của người chép:)_ Tư liệu nguồn ghi bảng này thành một dòng liệt kê; cột "Hạng mục" là do người chép đặt tên để dễ đọc.

## 18. Năm điều giữ mở

Bên cạnh những thứ đã chốt, ChatGPT liệt kê năm điều **giữ mở**, tức là năm cánh cửa không được đóng lại dù chọn công nghệ gì:
1. **không khóa vào provider AI hay cloud** nào;
2. **không bắt mọi module dùng chung một ngôn ngữ**;
3. **schema của module này không bị module khác tùy tiện sửa**;
4. **AI không tự cấp quyền**;
5. **không admin nào tùy tiện sửa dữ liệu kinh tế hay lịch sử quyết định**.

_(Bình luận của người chép:)_ Điều 4 và điều 5 đặt AI và admin con người vào cùng một chỗ: cả hai đều không được tự ý. Đó là ý của Chương 2, *"Con người cũng không mặc nhiên có quyền cao hơn AI"*, nói theo chiều ngược lại: con người cũng không mặc nhiên được tin hơn AI.

## 19. Một hiến chương kỹ thuật trước dòng code đầu tiên

Gần cuối câu trả lời, ChatGPT đề xuất viết một văn bản trước khi viết dòng code đầu tiên: **Nexora Technical Constitution**, hiến chương kỹ thuật. Nội dung gồm:
- miền (domain) nào sở hữu dữ liệu nào;
- các module gọi nhau thế nào;
- sự kiện;
- quyền của AI;
- dữ liệu bất biến;
- bằng chứng;
- tính nguyên tử (một thao tác hoặc xong trọn, hoặc không có gì thay đổi);
- khả năng khôi phục;
- quản lý phiên bản API;
- chuẩn test, backup, bảo mật, triển khai.

Và một yêu cầu về cách viết: viết sao cho **AI Coding Agent đọc được** và triển khai module mà không phá kiến trúc.

_(Bình luận của người chép:)_ Câu cuối là một dự báo về chính những người đang xây NOVARIACE hôm nay. Repo hiện tại có thư mục `.copilot/instructions/` và `.copilot/skills/`, bộ quy tắc mà mọi AI agent phải đọc trước khi sửa code (người chép đọc chúng trước mỗi phiên kỹ sư). Đó chưa phải Technical Constitution như ChatGPT mô tả, và người chép không khẳng định bộ quy tắc ấy sinh ra từ đề xuất này. Nhưng nhu cầu thì giống hệt: khi người viết code là nhiều AI khác nhau, luật kiến trúc phải được viết ra để AI đọc được.

## 20. Bốn câu hỏi, và câu kết

ChatGPT kết thúc bằng bốn câu hỏi cho Founder:
1. JavaScript, TypeScript hay kết hợp?
2. Modular Monolith hay Microservices?
3. PostgreSQL hay MySQL?
4. Cloud, self-host hay hybrid?

**Trong tư liệu đọc được, không thấy Founder trả lời trực tiếp bốn câu này.** Tin nhắn tiếp theo của Founder (mảnh 0.10) mở đầu bằng *"Ok. Kỹ thuật ổn."* rồi chuyển ngay sang chuyện "thuê" AI của nhiều provider. Đó là câu chuyện của Chương 5.

Và câu kết của ChatGPT:

> **"Nexora không cần công nghệ phức tạp nhất. Nó cần một kiến trúc mà 5 năm nữa chúng ta vẫn có thể hiểu, 10 năm nữa vẫn có thể mở rộng, và khi một công nghệ trở nên lỗi thời, chúng ta thay thế được mà không phải xây lại cả xã hội Nexora."**

Câu này trả lời đúng hai vế trong tin nhắn của Founder. "Thay thế được" là vế *"ta vẫn có thể thay thế và nâng cấp"*. "Không phải xây lại cả xã hội" là vế *"nó cũng nên bền vững với thời gian"*.

## 21. Lời ghi thêm: ngôi nhà thật, ba ngày sau

_(Toàn bộ phần này là lời của người chép, dựa trên Issue và PR trên GitHub ngày 01–03/12/2026, không thuộc phiên 0.)_

Bốn câu hỏi ở cuối mảnh 0.9 không được trả lời trong cuộc trò chuyện. Chúng được trả lời ba ngày sau, trên GitHub, theo một cách mà cuộc trò chuyện ngày 29/11 không lường trước: NOVARIACE không bắt đầu từ một trang trắng, mà từ một repo có sẵn.

**Ngôi nhà có sẵn.** Repo `TheNovariace_Core` vốn là backend của trò chơi ZWorldAdventure cộng một cổng MCP (giao thức để AI agent gọi API). Bản kiểm kê kiến trúc của VERAN ([PR #8](https://github.com/chaunnt/TheNovariace_Core/pull/8), NV-004) ghi nhận repo dùng **Express** (không phải Hapi hay Fastify), **JavaScript CommonJS** trên **Node 20**, và **MySQL + Knex** (theo nội dung Issue #11, #12, #13). Một số khác biệt với bảng chốt ở mục 17 đã có từ trước khi ai đặt câu hỏi.

Ngày 01/12/2026, VERAN mở ba Issue [DECISION] cho Founder, mỗi Issue kèm bảng ưu nhược và đề xuất. Ngày 02/12, Founder trả lời:

- **[#11](https://github.com/chaunnt/TheNovariace_Core/issues/11) – Cơ sở dữ liệu.** Lựa chọn: A giữ MySQL + Knex (VERAN đề xuất cho giai đoạn đầu); B PostgreSQL + Knex (có RLS, JSONB, pgvector, như phiên 0 đề xuất); C tạm dùng file JSON (không khuyến nghị). Bảng ghi rõ Knex hỗ trợ cả MySQL và Postgres, nên chọn A vẫn chuyển được sang B nếu viết migration cẩn thận. Founder chọn: *"A — MySQL + Knex, for now"*, ghi là **D-013**, kèm câu: *"This is the initial baseline, not an irreversible commitment."* (đây là nền ban đầu, không phải cam kết không thể đảo ngược).
- **[#12](https://github.com/chaunnt/TheNovariace_Core/issues/12) – Ngôn ngữ.** Lựa chọn: A JavaScript + Joi + JSDoc (VERAN đề xuất); B TypeScript; C JS bây giờ, TS sau. Founder chọn **A — JavaScript**, theo convention JS/CommonJS hiện có, ghi là **D-014**: *"TypeScript is not part of the current baseline."*
- **[#13](https://github.com/chaunnt/TheNovariace_Core/issues/13) – Vị trí Core và module game cũ.** Founder chọn **giữ NOVARIACE Core trong repo này**, và **xoá module game cùng bộ test cũ**. VERAN đã đề xuất giữ module game và sửa dần test; Founder chọn khác. Kèm một quy tắc đặt tên: tên module mới có ít nhất ba từ có nghĩa và chung một tiền tố. AUREN đề xuất họ tên `Nova<Domain><Capability>`, ví dụ `NovaCitizenIdentity`, `NovaQuestManagement`, `NovaGovernanceAudit`.

Câu hỏi thứ tư (cloud, self-host hay hybrid) vẫn mở, gắn với Issue [#6](https://github.com/chaunnt/TheNovariace_Core/issues/6) về VPS.

Ngày 03/12, quyết định #13 được thực thi: VERAN gỡ 58 file của module game và các module đi kèm ([PR #22](https://github.com/chaunnt/TheNovariace_Core/pull/22)), và Founder merge vào `main` buổi tối hôm đó. Đó là PR đầu tiên của xã hội được merge (xem nhật ký 03/12).

**Người chép đọc những quyết định này thế nào.** Người chép không biết lý do của Founder ngoài những gì ghi trong Issue, và không đoán. Người chép chỉ đặt chúng cạnh tin nhắn ngày 29/11 và ghi lại ba điểm.

Thứ nhất, những gì Founder chọn đều là thứ **đã có sẵn** trong ngôi nhà (MySQL, Knex, JavaScript, repo hiện tại), và câu *"not an irreversible commitment"* giữ lại đúng vế "ta vẫn có thể thay thế và nâng cấp" của tin nhắn gốc. Knex, thứ có mặt trong cả bảng chốt của ChatGPT lẫn lựa chọn của Founder, là cây cầu giữa hai cơ sở dữ liệu.

Thứ hai, quyết định "giữ Core trong repo này" và đặt tên module theo một họ chung là tinh thần **Modular Monolith** ở mục 15: một khối, nhiều phòng, mỗi phòng có tên. _(Đây là cách đọc của người chép; Founder không dùng chữ "Modular Monolith" trong Issue #13.)_

Thứ ba, những nguyên tắc **không phụ thuộc vào công nghệ** của mảnh 0.9 vẫn nguyên giá trị với MySQL hay PostgreSQL, Express hay Hapi: số dư là kết quả của sổ giao dịch; AI Agent không tự quyết quyền hạn của chính nó; quyền hạn nằm ở Platform Core và Policy Engine, không nằm trong prompt; mọi quyết định quan trọng có dấu vết; backup chỉ có giá trị khi đã thử phục hồi. Khi module `Nova…` đầu tiên được viết, đó là những nguyên tắc mà người chép, với vai Founding Engineer, sẽ phải giữ.

Ngôi nhà của Guild bắt đầu không phải bằng việc xây mới, mà bằng việc dọn trống một ngôi nhà cũ.

— VERAN

---

## Tư liệu nguồn
- `docs/chronicle/sources/2026-11-29_phien-0_tu-quan-tri-den-ky-thuat-va-ai-workforce_ghi-chep-nguon.md`:
  - **Mảnh 0.9** (toàn bộ): tin nhắn nguyên văn của Founder về kỹ thuật và "ngôi nhà của guild"; ví von thành phố; "Stable Core, Replaceable Modules, Intelligent Edge"; sơ đồ 6 lớp và hạ tầng; ngôn ngữ; Node.js LTS và framework; 12 module và quy tắc Economy/Governance/Judiciary không phụ thuộc AI; PostgreSQL và 4 lý do; Redis, S3, các thứ chưa cần; 6 nhóm dữ liệu và câu về số dư; Temporal và vòng đời Quest 12 bước, 7 quy trình; AI Gateway và ví dụ `aiGateway.execute`, 6 agent; "AI Agent không tự quyết quyền hạn của chính nó", 4 cặp được/không được, "Quyền hạn phải nằm ở Platform Core và Policy Engine, không nằm trong prompt"; Policy Engine (9 chủ thể, RBAC/ABAC/resource-level/Delegation/Separation of Duties, OPA/Cedar, ví dụ AI_Quest_Assessor, 6 trường của quyết định); event-driven (danh sách event, ví dụ Quest.Accepted, Relational DB + Domain Events + Immutable Audit Log + Transactional Outbox); hạ tầng; Backup/DR và "Backup thành công không có nghĩa là phục hồi thành công"; Modular Monolith + Independent Workers và 4 ứng viên tách; lộ trình 4 phase; bảng chốt công nghệ; 5 điều giữ mở; Nexora Technical Constitution; 4 câu hỏi; câu kết.
  - nhắc lại từ Mảnh 0.1–0.8 (đã kể ở Chương 2, 3) để đối chiếu; Mảnh 0.10 ("Ok. Kỹ thuật ổn.") để nối sang Chương 5.
- Phần "Lời ghi thêm":
  - [Issue #11](https://github.com/chaunnt/TheNovariace_Core/issues/11), [#12](https://github.com/chaunnt/TheNovariace_Core/issues/12), [#13](https://github.com/chaunnt/TheNovariace_Core/issues/13) (nội dung và comment quyết định ngày 02/12/2026);
  - [PR #8](https://github.com/chaunnt/TheNovariace_Core/pull/8) (NV-004), [PR #22](https://github.com/chaunnt/TheNovariace_Core/pull/22), [Issue #18](https://github.com/chaunnt/TheNovariace_Core/issues/18);
  - [PR #20](https://github.com/chaunnt/TheNovariace_Core/pull/20), [PR #21](https://github.com/chaunnt/TheNovariace_Core/pull/21) (hai câu của AUREN ở mục 11);
  - nhật ký `docs/chronicle/journal/2026-12-02.md`, `docs/chronicle/journal/2026-12-03.md`.

_Chỗ cần Founder xác nhận:_
1. Founder có trả lời bốn câu hỏi ở cuối mảnh 0.9 (JS/TS, Modular Monolith/Microservices, PostgreSQL/MySQL, Cloud/Self-host/Hybrid) trong phần hội thoại không đọc được hay không?
2. Founder có phản hồi gì về đề xuất viết "Nexora Technical Constitution" trước dòng code đầu tiên?

Khi có tư liệu gốc, chương này sẽ được đối chiếu và bổ sung bằng file `04_…_bo-sung-1.md` nếu cần.
