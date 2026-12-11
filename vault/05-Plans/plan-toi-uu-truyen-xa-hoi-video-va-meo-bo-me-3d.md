# Plan: Nâng cấp trang Truyện Xã Hội Video & Giao diện Mẹo Bố Mẹ 3D

- **Spec:** [[02-Specs/toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]
- **Ngày lập:** 2026-12-11

## Các bước triển khai theo TDD

1. **Red — Viết & cập nhật test trước**:
   - `src/components/ui/ZdogIcon3D.test.tsx`: thêm test render `'social-video-stage'`.
   - `src/features/social-stories/components/SocialStoriesLibrary.test.tsx`:
     - Cập nhật kiểm tra tiến độ `Đã xem 0/4 video` và tiêu đề/nhãn video mới (không còn `4–5 tranh`, `Đã đọc 0/4 truyện`).
     - Thêm test kiểm tra `ZdogIcon3D` (`social-video-stage`), sân khấu 3D trong modal Mẹo bố mẹ (`parent-tip-3d-*`), thẻ bước đánh số 3D, và bấm chip ngôi sao từ modal Mẹo bố mẹ để mở thẳng video đúng mốc thời gian.
   - `src/features/demo-shell/components/SocialStoriesFlow.test.tsx`: cập nhật assertion `Đã xem X/4 video`.

2. **Green — Triển khai mã nguồn**:
   - `src/components/ui/ZdogIcon3D.tsx`: thêm `buildSocialVideoStageScene` cho `'social-video-stage'`.
   - `src/features/social-stories/components/ParentTip3DScene.tsx` + `.module.css`: sân khấu 3D Three.js + fallback SVG 3D theo từng câu chuyện.
   - `src/features/social-stories/components/ParentPracticeTipModal.tsx` + `.module.css`: modal Mẹo bố mẹ 3D với sân khấu 3D, thẻ chuẩn bị clay, dải ngôi sao tương tác, thẻ bước số 3D và CTA 3D.
   - `src/features/social-stories/components/SocialStoryReader.tsx`: hỗ trợ `initialChapterId` & `initialTimeSeconds`.
   - `src/features/social-stories/components/SocialStoriesLibrary.tsx` + `.module.css`: cập nhật copy video, hero 3D pastel, thanh tiến độ 3D, nút Play 3D trên bìa, dải sao trên thẻ, và tích hợp `ParentPracticeTipModal`.

3. **Verify & Visual QA**:
   - Chạy `npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`).
   - Khởi chạy dev server và kiểm tra trực quan trang Truyện Xã Hội & modal Mẹo bố mẹ trên trình duyệt qua `browser` subagent (desktop + mobile).
   - Cập nhật `vault/04-Checkpoints/` và `vault/00-Index.md` (nếu cần).
