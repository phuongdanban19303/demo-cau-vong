# Spec: Dụng cụ học tập handmade (`CraftToolsFlipBookDialog`)

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-04
- **User Story**: [dung-cu-hoc-tap-handmade.md](../06-User-Stories/dung-cu-hoc-tap-handmade.md)

## 1. Mục tiêu & Ngữ cảnh

Bổ sung nút `Dụng cụ học tập` trong khu vực `.practiceActions` trên `HomePage.tsx` để mở hộp thoại sách lật trang `CraftToolsFlipBookDialog` chứa 5 đồ dùng học tập handmade thiết thực cho trẻ kèm ảnh thực tế từng bước.

## 2. Yêu cầu chức năng (Functional Requirements)

1. **Nút mở trên Trang chủ (`HomePage.tsx`)**:
   - Thêm nút `Dụng cụ học tập` (`aria-haspopup="dialog"`) cạnh `Mở Góc Học Tập` và `Xem lịch học` trong section `Tại sao chọn App Cầu Vồng`.
2. **Dữ liệu 5 đồ handmade (`src/features/home/data/handmadeToolsBook.data.ts`)**:
   - Đạt số lượng 5–10 món (5 món thực tế):
     1. Đồng hồ sinh hoạt bằng đĩa giấy
     2. Thẻ tranh giao tiếp sinh hoạt hàng ngày
     3. Bảng ghép nắp chai màu sắc
     4. Chai cảm giác lấp lánh giúp bé bình tĩnh
     5. Thanh kẹp gỗ lịch trình “Trước – Sau”
   - Mỗi món gồm: bìa/mục tiêu kỹ năng, thời gian làm ước tính, danh sách vật liệu đơn giản tại nhà, **1 hình ảnh thực tế đại diện đồng nhất** làm mẫu cho toàn món đồ kèm **3 bước hướng dẫn chi tiết** (lưu dưới dạng `.webp` tối ưu trong `src/assets/craft-tools/`), và mẹo cùng bé thực hành.
3. **Giao diện cuốn sách & chuyển động chậm rãi mượt mà (`CraftToolsFlipBookDialog.tsx`)**:
   - Kế thừa cấu trúc sách lật trang của `AutismFlipBookDialog` (bìa sách + mục lục 5 món, chấm số trang, nút `Trang trước` / `Trang sau`, kéo ngang `drag="x"`, phím mũi tên `ArrowLeft`/`ArrowRight`, chạm lật trang, `Về bìa`).
   - Tinh chỉnh tốc độ chuyển động hover góc giấy (`cornerCurl`) và hiệu ứng lật lá sách (`flippingLeaf`, `flippingCurlBand`, `spineShadowSweep`) chậm rãi, êm ái hơn (`0.85s` lật trang, `0.56s` hover góc trang) và tuân thủ `MotionConfig reducedMotion="user"` + `prefers-reduced-motion: reduce`.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] `HomePage` hiển thị nút `Dụng cụ học tập`; bấm vào mở hộp thoại `Dụng cụ học tập handmade`.
- [ ] Bìa sách hiển thị đủ 5 món đồ handmade trong mục lục; chạm vào món đầu tiên (`Đồng hồ sinh hoạt bằng đĩa giấy`) mở `Trang 1/5`.
- [ ] Trang chi tiết hiển thị vật liệu chuẩn bị, 1 hình ảnh thực tế đại diện đồng nhất kèm 3 bước hướng dẫn chi tiết, và mẹo thực hành cùng con.
- [ ] Hỗ trợ lật trang qua `Trang sau`, `Trang trước`, chọn số trang, `Về bìa`, phím mũi tên và đóng bằng `Escape` trả focus về nút `Dụng cụ học tập`.
