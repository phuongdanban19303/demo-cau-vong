# Spec — Dấu hiệu sớm trong cẩm nang phổ tự kỷ

- **Ngày tạo** 2026-12-04
- **Trạng thái** Đã triển khai
- **User story** [Dấu hiệu sớm](../06-User-Stories/dau-hieu-som-pho-tu-ky.md)

## Mục tiêu

Bố mẹ đọc được dấu hiệu sớm và biết cách đưa quan sát cụ thể đến buổi khám phát triển.

## Yêu cầu chức năng

- Thêm một chương ngay sau “Vì sao gọi là phổ?”. Bìa, mục lục và điều hướng phản ánh tổng số sáu chương.
- Trình bày dấu hiệu ở mốc 9, 12, 18 và 24 tháng dưới dạng danh sách ngắn. Giải thích vai trò của các mốc trong theo dõi phát triển và vai trò của đánh giá chuyên môn trong chẩn đoán.
- Hướng dẫn đặt lịch khám nhi sớm khi lo lắng hoặc trẻ mất kỹ năng từng có. Gợi ý mang ví dụ và hỏi về sàng lọc phát triển, thính lực nếu trẻ ít đáp lại âm thanh.
- Gắn nguồn [CDC về dấu hiệu phổ tự kỷ](https://www.cdc.gov/autism/signs-symptoms/index.html) và [Bệnh viện Nhi Trung ương về phát hiện sớm](https://benhviennhitrunguong.gov.vn/to-chuc-tap-huan-sang-loc-phat-hien-som-chuan-doan-can-thiep-tre-co-roi-loan-pho-tu-ky-cho-can-bo-cong-tac-xa-hoi.html) trong cẩm nang.

## Tiêu chí nghiệm thu

1. Từ bìa, chọn chương mới sẽ mở trang 2/6 với bốn mốc tuổi, hướng dẫn đi khám và nguồn tham khảo.
2. Từ chương 1, bấm Trang sau sẽ mở chương mới. Từ chương mới, Trang sau mở “Quan sát trước khi phản ứng”. Trang cuối hiển thị 6/6 và khóa nút Trang sau.

## Ranh giới kỹ thuật

Dùng cẩm nang hiện tại trong `src/features/home` và minh họa 2D có sẵn. Phần bổ sung là nội dung đọc trong cẩm nang.
