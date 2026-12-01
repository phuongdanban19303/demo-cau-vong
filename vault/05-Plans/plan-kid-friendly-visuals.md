# Plan: Thiết kế lại Giao diện Thân thiện Trẻ em (Sensory-Safe Storybook UI, Hình ảnh & Icon Ngộ nghĩnh)

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-11-27
- **Spec liên quan**: [asd-companion-demo-flow.md](../02-Specs/asd-companion-demo-flow.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, Sensory-Safe ASD Design, Checkpoint)

---

## 1. Triết lý Thiết kế (Child-Friendly & Sensory-Safe)

- **Thân thiện với trẻ & phụ huynh**: Chuyển từ phong cách "dashboard cứng" sang phong cách **sách tranh pastel mềm mại** — đường nét bo tròn, màu cầu vồng dịu mắt, nút bấm nổi nhẹ kiểu đồ chơi mềm (`tactile pill`), font chữ bo tròn (`Nunito`) dễ đọc.
- **An toàn giác quan (Sensory-Safe cho trẻ ASD)**: Tuyệt đối không dùng màu neon chói, không hiệu ứng nhấp nháy gắt; giữ nền kem/trắng dịu (`#fffdf9` / `#f8fafc`) và độ tương phản êm mắt.

---

## 2. Các Hạng mục Nâng cấp Cụ thể

### A. Hình ảnh Minh họa Đáng yêu (`image-generator` → `src/assets/illustrations/`)

Tạo bộ **7 tranh minh họa phong cách sách tranh thiếu nhi (soft pastel flat illustration)** không chữ rối, đồng bộ phong cách:

1. `rainbow-mascot.png` — Linh vật **"Bạn Cầu Vồng"** (đám mây & cầu vồng mỉm cười dễ thương) đặt ở Header / lời chào đầu trang.
2. `domain-communication.png` — Bé và mẹ chơi thổi bong bóng nhìn mắt nhau (cho nhóm _Giao tiếp & Xã hội_).
3. `domain-repetitive.png` — Bé xếp khối gỗ cầu vồng cùng đồng hồ cát vui vẻ (cho nhóm _Hành vi lặp lại_).
4. `domain-sensory.png` — Bé đeo tai nghe êm dịu ngồi trong góc gối mềm ấm áp (cho nhóm _Xử lý giác quan_).
5. `domain-feeding-gi.png` — Bé vui vẻ khám phá đĩa trái cây sắc màu thân thiện (cho nhóm _Ăn uống & Tiêu hóa_).
6. `domain-emotion-sleep.png` — Chú gấu bông ôm gối ngủ ngon dưới trăng sao dịu dàng (cho nhóm _Cảm xúc & Giấc ngủ_).
7. `celebration-rainbow.png` — Khung cảnh trẻ và bố mẹ ăn mừng dưới cầu vồng sao vàng (cho **Bước 4: Tổng kết Lộ trình**).

### B. Hệ thống Icon & Sticker Ngộ nghĩnh (`src/components/ui/PlayfulSticker.tsx`)

- Bên cạnh `lucide-react`, xây dựng bộ **SVG Sticker màu sắc ngộ nghĩnh** (mặt trời cười, ngôi sao lấp lánh, mây cầu vồng, tim bay, vương miện nhỏ, đồng hồ hoạt hình, ống nghe vui nhộn...) dùng cho:
  - Các nút bước `1 → 2 → 3 → 4` trên thanh Stepper.
  - **Thẻ trực quan PECS cho trẻ** trong Bước 2 & Modal Bước 3: Mỗi thẻ (`Nhìn mắt mẹ`, `Con muốn nữa`, `Ồn quá!`, `Con đau bụng`, `Giờ đi ngủ`...) có tranh SVG biểu cảm ngộ nghĩnh kích thước lớn giống thẻ học thật cho bé!
  - Hiệu ứng huy hiệu Sao (`⭐`) dễ thương kiểu phần thưởng thiếu nhi (Token Economy).

### C. Thanh Menu Đáy kiểu App Điện thoại (Bottom Tab Bar) & Bố cục Mềm mại

- **Loại bỏ cụm 4 nút Stepper to ở đầu trang** (trên mobile đang chiếm nhiều diện tích theo ảnh chụp).
- **Header trên siêu gọn**: Chỉ gồm linh vật Bạn Cầu Vồng + tên `App Cầu Vồng` + huy hiệu `⭐ Sao` + nút `Reset` gọn gàng trên 1 hàng.
- **Bottom Navigation Bar cố định dưới đáy** (phong cách app điện thoại, nổi bo tròn mềm kiểu dock trên desktop):
  - 4 mục kèm icon ngộ nghĩnh & nhãn ngắn: `Vấn đề` • `Học liệu` • `Lịch tập` • `Tiến bộ`.
  - Hiển thị trạng thái active nổi bật (pill pastel + icon) và dấu tick khi bước trước đã qua.
  - `.app-shell` chừa `padding-bottom: 6.5rem` để nội dung & nút CTA không bao giờ bị thanh menu đáy che khuất.
- **Typography & Cảm giác chạm thân thiện**:
  - Nhúng font **`Nunito`** (từ Google Fonts, fallback `system-ui`) mang nét chữ tròn trịa thân thiện với trẻ nhỏ.
  - Bo góc mềm hơn (`1.25rem`–`1.5rem`), viền pastel nhẹ, nút CTA có chiều sâu nổi nhẹ (`box-shadow: 0 3px 0 ...`) tạo cảm giác vui tay khi chạm/bấm.
  - **Bước 1 (Bento 3×2)**: Mỗi thẻ có **hình minh họa pastel**; ô thứ 6 có hình Bạn Cầu Vồng vẫy tay mời chọn Hồ sơ Demo nhanh; thanh chọn nhanh mức độ & nút `Tiếp tục: Xem Học liệu` đặt gọn ngay dưới lưới (không đụng thanh menu đáy).
  - **Bước 2 (Kho Học liệu)**: Card giống **thẻ truyện tranh / khóa học thiếu nhi** với hình minh họa chủ đề + icon sticker.
  - **Bước 3 (Thời khóa biểu)**: Thêm sticker Sáng (Mặt trời cười) / Chiều (Đám mây nắng) / Tối (Mặt trăng ngủ) ở đầu các hàng buổi, giữ nguyên tính năng bấm vào nhiệm vụ xem chi tiết & cân đều 7 cột.
  - **Bước 4 (Biểu đồ & Tổng kết)**: Thêm banner minh họa `celebration-rainbow.png` chúc mừng tiến bộ của con bên cạnh các biểu đồ SVG sắc nét.

---

## 3. Danh sách File dự kiến thay đổi / tạo mới

| File                                                                                 | Mục đích                                                                                   |
| :----------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| `src/assets/illustrations/*.png`                                                     | 7 hình minh họa sách tranh pastel tạo qua `image-generator`                                |
| `src/components/ui/PlayfulSticker.tsx`                                               | Bộ SVG Sticker & hình minh họa biểu cảm cho thẻ PECS / Thời khóa biểu                      |
| `src/components/ui/index.ts`                                                         | Export `PlayfulSticker`                                                                    |
| `index.html`                                                                         | Nhúng font `Nunito` thân thiện trẻ em                                                      |
| `src/styles/index.css`                                                               | Bảng màu nền kem ấm dịu mắt, bo góc tròn, nút xúc giác nổi nhẹ, style hình minh họa        |
| `src/features/demo-shell/components/DemoShell.tsx`                                   | Header 1 hàng có linh vật Bạn Cầu Vồng + Bottom Tab Bar cố định kiểu app điện thoại        |
| `src/features/assessment/components/ProblemSelector.tsx`                             | Gắn hình minh họa 5 nhóm vấn đề + thẻ thứ 6 linh vật Demo nhanh                            |
| `src/features/solutions/components/SolutionsView.tsx` & `LearningMaterialDetail.tsx` | Card học liệu có hình minh họa + Thẻ PECS có Sticker ngộ nghĩnh                            |
| `src/features/roadmap/components/RoadmapView.tsx`                                    | Sticker Sáng/Chiều/Tối cho bảng Thời khóa biểu & sao thưởng ngộ nghĩnh                     |
| `src/features/progress/components/ProgressView.tsx`                                  | Banner chúc mừng tiến bộ của trẻ + giữ nguyên biểu đồ SVG                                  |
| `src/features/**/components/*.test.tsx`                                              | Cập nhật & bổ sung test kiểm tra hình minh họa `<img>` có `alt` đầy đủ và Sticker hiển thị |

---

## 4. Thứ tự TDD & Kiểm chứng

1. **Pha Red**: Cập nhật unit tests (`ProblemSelector.test.tsx`, `SolutionsView.test.tsx`, `RoadmapView.test.tsx`, `ProgressView.test.tsx`) kiểm tra hiển thị hình minh họa (`getByAltText` / `img`) và sticker Sáng/Chiều/Tối; chạy `npm run test` xác nhận Red.
2. **Tạo tài nguyên ảnh**: Gọi subagent `image-generator` song song để tạo 7 file minh họa lưu vào `src/assets/illustrations/`.
3. **Pha Green**: Xây `PlayfulSticker.tsx`, cập nhật `index.html`, `index.css` và các components 4 bước để pass toàn bộ tests.
4. **Pha Refactor & `/test`**: Chạy `npm run format && npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`) đạt exit code 0.
