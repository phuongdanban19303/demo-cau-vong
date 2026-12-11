# Plan: Chặng 3 — Game #4: Giỏ Phân Loại Phép Thuật 3D

- **Spec**: [game-gio-phan-loai-3d.md](../02-Specs/game-gio-phan-loai-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước TDD

1. Sinh 9 đồ vật hoạt hình 3D cười tươi (`apple`, `banana`, `strawberry`, `car`, `plane`, `boat`, `backpack`, `book`, `crayon`) bằng `image-generator` và tách nền trong suốt `.png` vào `src/assets/cards/sort-items/`.
2. Sinh 2 nền 3D toàn màn hình riêng cho Game #4: `sort-backdrop-boy.jpg` và `sort-backdrop-girl.jpg` lưu vào `src/assets/illustrations/`.
3. TDD Red → Green cho `magicSortEngine.ts` (`magicSortEngine.test.ts`).
4. TDD Red → Green cho `MagicSortGame.tsx` (`MagicSortGame.test.tsx`), nối vào `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `kidGames.data.ts` và CSS cho bong bóng pha lê & giỏ 3D trong `src/styles/index.css`.
5. Chạy `npm run verify`, ghi checkpoint và dừng để người dùng kiểm tra Game #4.
