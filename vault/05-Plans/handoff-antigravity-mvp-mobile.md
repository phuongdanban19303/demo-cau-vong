# Bàn giao Antigravity — Flow mobile mới Cầu Vồng

- **Ngày**: 2026-12-01.
- **Workspace**: `E:\Trung\Code\demo-cau-vong`.
- **Mục tiêu**: Antigravity tiếp nhận triển khai plan đã được người dùng chấp thuận.
- **Trạng thái thực tế**: mới hoàn thành khảo sát, spec và plan; chưa triển khai flow mobile mới. Lượt Codex bắt đầu triển khai đã bị ngắt trước khi chạy tool hoặc sửa code sản phẩm.

## 1. Prompt để dán vào Antigravity

```text
Bạn tiếp nhận triển khai dự án Cầu Vồng trong E:\Trung\Code\demo-cau-vong.

Đọc theo thứ tự:
1. AGENTS.md
2. vault/02-Specs/mvp-mobile-phu-huynh-va-be.md
3. vault/05-Plans/plan-mvp-mobile-phu-huynh-va-be.md
4. vault/05-Plans/handoff-antigravity-mvp-mobile.md

Người dùng đã duyệt plan bằng yêu cầu “Please implement the plan.” rồi chuyển
người thực hiện sang Antigravity. Hãy triển khai toàn bộ plan theo task 1–8,
không làm lại brainstorming/plan, không xin duyệt lại lựa chọn đã chốt.

Mục tiêu: mobile dễ dùng cho phụ huynh và bé ở nhiều độ tuổi, điều chỉnh theo
khả năng; đánh giá dấu hiệu/khả năng → mục tiêu → học liệu → lịch tập phù hợp
→ thực hành → ghi nhanh kết quả → theo dõi tiến bộ → đánh giá lại.

Giữ Góc con, bài tương tác cùng bố mẹ, 16 hoạt động và 10 trò hiện có,
cộng sao, đổi giải trí, cấu hình và cảnh báo hết giờ. Thêm 3 bài tương tác
giác quan/ăn uống/chuẩn bị ngủ đã mô tả trong plan; không chỉ tạo thẻ trống.
Bỏ login/register, vai trò chuyên gia/giáo viên, Hiểu con, nhật ký ABC,
giao diện ông bà và công cụ trình diễn khỏi flow chính.

Bốn tab phụ huynh: Hôm nay / Học liệu / Lịch tập / Tiến bộ.
Đánh giá ban đầu là flow thiết lập; Đánh giá lại nằm trong Tiến bộ.
Lưu cục bộ cho một bé; chưa có backend/đồng bộ tài khoản/camera/AI nhận hành vi.
Không biến yêu cầu bỏ ABC thành bỏ toàn bộ quan sát hành vi hoặc kết quả tập.

Kiểm tra git status/diff trước khi sửa. Workspace có thay đổi sẵn từ trước;
giữ nguyên và tích hợp, không reset/checkout đè. Chạy baseline verify trước
build; làm TDD Red–Green–Refactor, type strict, alias @/, feature public APIs.
Chỉ format file đã sửa; chạy npm.cmd run verify và checkpoint sau pha lớn.

Giữ storage key gia đình và lock giao dịch như plan. Backup trước migration;
giữ sao, lượt giải trí đang chạy, tranh, lịch, log, pending và resume.
Không suy diễn phần trăm từ log cũ không có mẫu số. Không cộng lại sao khi sửa
hoặc xác nhận hai lần. Không khẳng định tiến bộ bệnh dựa trên sao/lượt chơi.

Tiếp tục cho đến khi toàn bộ flow và regression kiểm tra xong; không dừng
ở việc đổi tab, viết tài liệu, làm vài màn mẫu hoặc tạo placeholder.
Chỉ hỏi nếu phát hiện blocker mới thực sự không thể suy ra từ repo/plan;
tiếp tục phần không bị ảnh hưởng. Không commit/push/deploy thay người dùng
nếu chưa có yêu cầu tương ứng. Báo cáo kết quả với bằng chứng test và mobile QA.
```

## 2. Điều cần biết trước khi triển khai

- Spec ban đầu từng là Draft; đã cập nhật Approved cùng các lựa chọn đã chốt. Plan mới là nguồn ưu tiên cho flow này khi khác với các spec demo cũ.
- Thay đổi sẵn khi bàn giao: `src/App.test.tsx`, `src/features/demo-shell/components/DemoShell.tsx`, `src/features/demo-shell/components/FamilySchedule.test.tsx`, `src/styles/index.css`, `vault/00-Index.md`. Danh sách có thể thay đổi; dùng git status/diff thực tế.
- Các tài liệu của flow mới có thể chưa được git track/commit; chúng vẫn ở workspace. Đọc trực tiếp, không chỉ đọc HEAD.
- Source hiện tại có AuthProvider và login parent/teacher/specialist; không dùng kết luận khảo sát cũ nói chưa có auth để bỏ sót phần dọn vai trò.
- Có 13 học liệu/5 nhóm nhưng chỉ hai liên kết material→activity: `sol-comm-2 → comm-what-to-play`, `sol-cog-socks → cog-match-socks`. Giữ nhóm dấu hiệu và kỹ năng riêng, dùng registry nhiều–nhiều.
- SolutionsView và RoadmapView có callback bắt đầu, nhưng DemoShell chưa truyền đầy đủ; phải nối thật, không chỉ đổi nhãn.
- Một số mức support đang mặc định independent. Form mới không được lặp lại cách tự điền thành công khi chưa có quan sát.
- Rewards đọc/ghi root document qua `redeemRewardAtomically` và `withStorageLock`; đổi shape hoặc key tùy tiện có thể mất/double sao. Có cả `showcaseFamilyBackup` cần xử lý.
- PowerShell chặn npm.ps1/npx.ps1; dùng `npm.cmd`/`npx.cmd`, không cần đổi execution policy.
- Baseline lúc chuẩn bị bàn giao: `npm.cmd run verify` PASS toàn bộ typecheck, lint, format, 24 test files / 127 tests và production build. Đây là kiểm tra code hiện tại, chưa phải kiểm chứng flow mới; Antigravity cần chạy lại trên trạng thái workspace khi tiếp nhận.
- Không có Supermemory tool khả dụng trong phiên Codex. Antigravity chỉ dùng nếu thật sự kết nối; thiếu memory không chặn build.

## 3. Tiêu chí kết thúc

- Đi trọn chuỗi đánh giá → học liệu → lịch → bài → ghi nhận → tiến bộ trên mobile.
- Ba bài mới thực sự tương tác, có kết quả và pause/resume.
- Công thức, dữ liệu thiếu, baseline/version và migration đúng; sao/giải trí không hồi quy.
- Không còn entrypoint login, chuyên gia, Hiểu con, ABC trong flow mới.
- Full verify pass và browser QA ở 360/390/430 px, dùng được từ 320 px.
- Checkpoint và báo cáo nêu rõ phần đã kiểm chứng, phần còn giới hạn; không tuyên bố được thẩm định lâm sàng.
