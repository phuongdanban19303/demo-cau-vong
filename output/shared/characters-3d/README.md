# Thư viện Nhân vật 3D Dùng chung (`output/shared/characters-3d/`)

Thư mục này gom toàn bộ tạo hình chuẩn **3D Pixar** (cùng ánh sáng, tỷ lệ, da mềm và bàn tay 5 ngón) để tái sử dụng xuyên suốt mọi video & sách tranh các ca lâm sàng — khi làm ca mới chỉ cần giữ các ảnh nhân vật ở đây và đổi **ngữ cảnh (bối cảnh + hành động)**.

## Danh sách 5 nhân vật chuẩn

| Nhân vật                 | Trạng thái               | Tệp ảnh                              | Đặc điểm nhận diện cố định                                                          |
| :----------------------- | :----------------------- | :----------------------------------- | :---------------------------------------------------------------------------------- |
| **Bé trai (An, 6 tuổi)** | Đã có                    | [an-nam-6tuoi.jpg](an-nam-6tuoi.jpg) | Tóc nâu có 1 lọn vểnh, áo polo xanh ngọc cổ kem, quần short xanh xám, giày cam nhạt |
| **Cô giáo**              | Đã có                    | [co-giao.jpg](co-giao.jpg)           | Tóc búi thấp, áo len cardigan màu mơ ngoài áo kem, quần xanh xám, giày bệt nâu      |
| **Mẹ**                   | Đã có                    | [me.jpg](me.jpg)                     | Tóc nâu ngang vai, áo len xanh xô thơm cổ kem, quần xanh xám, dép be nâu            |
| **Bác sĩ / Chuyên gia**  | Chờ quota hồi (`~4h20m`) | `bac-si-chuyen-gia.jpg`              | Đã khóa sẵn prompt chuẩn tại [characters.json](characters.json)                     |
| **Bé gái (6 tuổi)**      | Chờ quota hồi (`~4h20m`) | `be-gai-6tuoi.jpg`                   | Đã khóa sẵn prompt chuẩn tại [characters.json](characters.json)                     |

## Bối cảnh dùng chung

- **Sân trường & ghế gỗ**: [bg-san-truong.jpg](bg-san-truong.jpg)

## Cách dùng xuyên suốt các video khi đổi ngữ cảnh

1. **Sinh ảnh ngữ cảnh mới**: Đính kèm ảnh nhân vật cần xuất hiện (ví dụ `an-nam-6tuoi.jpg` + `bac-si-chuyen-gia.jpg` hoặc `be-gai-6tuoi.jpg` + `me.jpg`) làm ảnh tham chiếu, mô tả bối cảnh mới (phòng khám, lớp học, phòng khách, bàn ăn...).
2. **Tạo chuyển động tương tác qua lại**: Dùng ảnh First Frame / Last Frame kết hợp nhân vật chuẩn trong công cụ Video AI (xem [PROMPTS-3D-VIDEO-FREE.md](../../pdf/ca-16/v5/PROMPTS-3D-VIDEO-FREE.md)) rồi đưa các clip vào Remotion ghép thoại Việt và phụ đề.
