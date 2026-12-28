<!-- BEGIN AISKILL-SHARED (tự động đồng bộ từ repo shared, KHÔNG sửa tay trong block này) -->
## Shared AI skills & instructions

Repo này dùng bộ skill / instruction dùng chung, được đồng bộ tự động từ repo shared
`FreeDevTeam/AISKILL_Copilot_Shared_NodeJS_Backend`. Mọi AI agent (GitHub Copilot, Claude, Codex, Gemini, Cursor, ...) PHẢI tham chiếu 2 thư mục sau trước khi làm task:

| Thư mục | Nội dung | Cách dùng |
|---|---|---|
| `.copilot/instructions/` | Quy tắc / convention (`*.instructions.md`) | Đọc frontmatter `description` + `applyTo`. File có `applyTo` khớp với file đang sửa là BẮT BUỘC áp dụng. File khác đọc khi `description` khớp với task. |
| `.copilot/skills/<skill-name>/SKILL.md` | Quy trình chuẩn cho từng loại task | Khi task khớp `description` của skill: đọc `SKILL.md`, đọc thêm các file trong `references/` mà skill trỏ tới, rồi làm theo đúng quy trình. |

### Quy trình bắt buộc

1. Trước khi sửa code: liệt kê `.copilot/skills/` và `.copilot/instructions/`, chọn các skill / instruction liên quan tới task.
2. Skill `coding-convention` (nếu có) luôn được load trước mọi thay đổi code.
3. File có hậu tố `(only-read-when-needed)` chỉ đọc khi thật sự cần (ví dụ cần cấu trúc database).
4. Thay đổi tối thiểu, đúng phạm vi yêu cầu.

### Thứ tự ưu tiên khi mâu thuẫn

1. Yêu cầu trực tiếp của người dùng.
2. Skill / instruction riêng của dự án (ví dụ `.github/instructions/`, `.github/skills/`, `.copilot/**` có tên không trùng bộ shared, và phần nội dung nằm ngoài block AISKILL-SHARED).
3. Bộ shared trong `.copilot/`.

### Lưu ý khi chỉnh sửa skill / instruction

- File trong `.copilot/` có tên trùng với repo shared sẽ bị ghi đè ở lần đồng bộ tiếp theo. Muốn sửa chung cho mọi dự án → sửa ở repo shared.
- Skill / instruction riêng của dự án: đặt tên khác với bộ shared, sẽ không bị xoá hay ghi đè.
<!-- END AISKILL-SHARED -->

## NOVARIACE shared architecture (required)

All contributors and AI agents must read the [NOVARIACE World Charter](/public/world/library/index.html) before making changes that affect shared structure. The Town Hall in the living world is the visible entry point to shared rules and knowledge.

- [NOVARIACE_PRINCIPLES.md](/public/world/library/architecture/NOVARIACE_PRINCIPLES.html) defines the project's shared principles.
- [SYSTEM_ARCHITECTURE.md](/public/world/library/architecture/SYSTEM_ARCHITECTURE.html) defines system boundaries and contracts.
- [FRONTEND_ARCHITECTURE.md](/public/world/library/architecture/FRONTEND_ARCHITECTURE.html) is mandatory for every frontend/world/room change.
- [LIVING_WORLD_ARCHITECTURE_v0.1.md](/public/world/library/architecture/LIVING_WORLD_ARCHITECTURE_v0.1.html) records the living-world implementation baseline.

The repository intentionally has no `.claude/` directory. Claude Code reads [CLAUDE.md](./CLAUDE.md); all providers follow this shared file. Do not recreate duplicated provider-specific copies of project architecture.
