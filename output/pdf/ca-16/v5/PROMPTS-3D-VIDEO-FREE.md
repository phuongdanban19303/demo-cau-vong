# Gói Tạo Video AI 3D Chuyển động Tự nhiên Miễn phí — Ca 16 “Con thấy thế nào?”

## 1. Thư mục ảnh chuẩn để thả vào Web AI Video

- **Thư mục nhân vật dùng chung cho mọi video**: `output/shared/characters-3d/`
  - `an-nam-6tuoi.jpg` (Bé trai An)
  - `co-giao.jpg` (Cô giáo)
  - `me.jpg` (Mẹ)
  - `bg-san-truong.jpg` (Sân trường chuẩn)
- **Gói 5 ảnh đầu/cuối đánh số sẵn cho Ca 16**: `output/pdf/ca-16/v5/ai-video-pack/`
  - `01-walk-to-teacher.jpg`
  - `02-teacher-ask.jpg`
  - `03-an-think.jpg`
  - `04-an-tired.jpg`
  - `05-bench-rest.jpg`

---

## 2. Cách tạo 5 clip chuyển động tương tác qua lại miễn phí (MiniMax Hailuo / Kling / Vidu)

Dùng credit miễn phí hằng ngày trên **MiniMax Hailuo AI** (`hailuoai.video`), **Kling AI** (`klingai.com`), hoặc **Vidu** (`vidu.com`), chọn chế độ **Image-to-Video (Start Frame → End Frame)** cho từng cảnh dưới đây, tải MP4 về lưu thành `clip1.mp4` .. `clip5.mp4` trong:

`output/pdf/ca-16/v5/remotion/public/videos/`

Sau đó mở terminal tại `output/pdf/ca-16/v5/remotion` và chạy **1 lệnh duy nhất**:

```bash
npm run render
```

Remotion **tự động phát hiện** `clip1.mp4..clip5.mp4` (không cần sửa code) và tự ghép khớp **2 giọng tiếng Việt, phụ đề, tiếng bước/đặt bóng và 5 thẻ cảm xúc–nhu cầu** thành `output/pdf/ca-16/v5/video-ca-16-v5.mp4`!

---

### Cảnh 1 — `clip1.mp4` (tối thiểu 3.6s, dùng clip 5s–6s)

- **Start Frame**: `ai-video-pack/01-walk-to-teacher.jpg`
- **End Frame**: `ai-video-pack/02-teacher-ask.jpg`
- **Prompt**:
  > `Pixar 3D CGI animation, single continuous shot, warm morning sunlight. The 6-year-old boy hugs the coral-and-yellow striped ball gently against his chest with both 5-finger hands, walks smoothly forward along the sandy path with planted footsteps and natural stride, slowing into a balanced stop facing the smiling teacher. The teacher turns warmly and leans slightly forward with an inviting open 5-finger hand. Natural blinking, soft breeze, no cuts, no text.`

### Cảnh 2 — `clip2.mp4` (tối thiểu 2.3s, dùng clip 5s)

- **Start Frame**: `ai-video-pack/02-teacher-ask.jpg`
- **Prompt**:
  > `Pixar 3D CGI animation, single continuous medium two-shot. The kind female teacher leans slightly forward with a warm smile, softly gesturing with her open 5-finger palm and speaking gently to the boy. The 6-year-old boy stands calmly hugging his striped ball, blinking naturally and nodding politely. Natural facial micro-expressions, soft morning light, no cuts, no text.`

### Cảnh 3 — `clip3.mp4` (tối thiểu 4.5s, dùng clip 5s–6s)

- **Start Frame**: `ai-video-pack/03-an-think.jpg`
- **End Frame**: `ai-video-pack/04-an-tired.jpg`
- **Prompt**:
  > `Pixar 3D CGI animation, locked camera medium close-up, single continuous shot. The 6-year-old boy pauses thoughtfully while looking down at the striped ball in his 5-finger hands, his shoulders softly relax and droop slightly, then he gently looks toward the listening teacher with softly half-lidded tired eyes and speaks gently. The teacher listens warmly and nods slightly. Natural breathing and blinking, no cuts, no text.`

### Cảnh 4 — `clip4.mp4` (tối thiểu 5.2s, dùng clip 5s–6s)

- **Start Frame**: `ai-video-pack/02-teacher-ask.jpg`
- **End Frame**: `ai-video-pack/05-bench-rest.jpg`
- **Prompt**:
  > `Pixar 3D CGI animation, single continuous medium-wide shot. The smiling teacher gestures gently with her open 5-finger hand toward the honey-wood park bench on the right. Both the boy hugging his striped ball and the teacher walk smoothly together to the wooden bench and sit down comfortably side by side with hips resting on the bench seat and knees naturally bent. The boy leans forward keeping both 5-finger hands on the ball until it touches the sandy ground beside his orange sneakers, then softly opens his hands and rests them on his lap. No cuts, no text.`

### Cảnh 5 — `clip5.mp4` (tối thiểu 6.6s — có thể lặp lại hoặc tạo clip 5s–10s)

- **Start Frame**: `ai-video-pack/05-bench-rest.jpg`
- **End Frame**: `ai-video-pack/05-bench-rest.jpg`
- **Prompt**:
  > `Pixar 3D CGI animation, single calm steady shot. The 6-year-old boy and the kind teacher sit peacefully side by side on the wooden park bench in warm morning sunlight, gentle breathing, natural blinking, subtle warm smiles, soft rustling tree leaves in the breeze. The coral-and-yellow striped ball stays completely still on the sandy ground beside the boy's sneakers. No camera jump, no text.`
