# Spec: Banner ngang đồng hành

- **Trạng thái**: Implemented.
- **Ngày tạo**: 2026-12-03.

## 1. Mục tiêu và ngữ cảnh

Thay phần tranh hero trên Trang chủ bằng ba banner ngang trong cùng một vùng chuyển bằng vuốt/chọn, khoảng 1/3 màn hình phía trên. Giữ nội dung đang có bên dưới.

## 2. Yêu cầu

- Ba tranh mới, dạng ngang 5:2, chữ lớn trực tiếp trong ảnh bên trái, nhân vật phía phải.
- Chủ đề 1: “Hiểu hành vi của con”; tóm tắt “Yếu tố khởi phát · Biểu hiện · Nhu cầu”.
- Chủ đề 2: “Hỗ trợ giao tiếp”; tóm tắt “Chơi tương tác · Cử chỉ · AAC”.
- Chủ đề 3: “Chăm sóc sức khỏe”; tóm tắt “Giấc ngủ · Dinh dưỡng · Khám sức khỏe”.
- Mỗi banner dùng một tiêu đề không quá 7 từ và tóm tắt không quá 12 từ; chữ tiếng Việt đã nằm trong ảnh theo yêu cầu bổ sung; cung cấp alt đầy đủ.
- Chạm banner 1 mở Hiểu con; banner 2 mở chủ đề giao tiếp; banner 3 mở học liệu. Chọn chủ đề/vuốt chỉ đổi banner, không tự điều hướng.
- Không tự chuyển, không animation mới, hỗ trợ bàn phím và giảm chuyển động.
- Giữ tiêu đề Trang chủ, hai nút khởi đầu và nội dung sẵn có bên dưới; không thay màn onboarding đăng nhập.

## 3. Tiêu chí nghiệm thu

- Given Trang chủ, When mở trang, Then có vùng ba chủ đề ngang trong hero với ảnh đầu và chữ ngắn.
- Given vùng banner, When chọn từng chủ đề hoặc vuốt, Then thấy đúng ảnh/nội dung; vuốt dọc không đổi ảnh.
- Given banner hiện tại, When chạm, Then gọi đúng luồng sẵn có.
- Given điện thoại 360 × 640 và 390 × 844, Then vùng banner cao không quá 33svh, chữ rõ, không tràn ngang, chi tiết bên dưới giữ nguyên.
- Given người dùng dùng bàn phím, Then chọn banner bằng nút thật và thấy trạng thái đang chọn.

## 4. Kỹ thuật và nội dung

- Trong feature home: HomeGuidanceBanners.tsx, CSS module và test đồng vị trí; tích hợp HomePage.tsx và HomePage.test.tsx.
- Asset: src/assets/illustrations/home-guidance-v2/, dùng import alias @/.
- Không thêm thư viện, API hoặc dữ liệu cá nhân; không thay kiến trúc nên không cần ADR.
- Nội dung là tóm tắt giáo dục; yếu tố khởi phát không đồng nghĩa nguyên nhân tự kỷ. Không hứa chữa khỏi hoặc ép giao tiếp mắt.
- Nguồn: [NICE CG170](https://www.nice.org.uk/guidance/cg170/chapter/Recommendations), mục 1.3.1, 1.4.1–1.4.9, 1.7; [ASHA AAC](https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/).
