import type { QuizQuestion } from '../types/quiz.types';

export const FEEDING_QUIZ_PASS_THRESHOLD = 4;

export const FEEDING_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-sos-80-20',
    prompt:
      'Câu 1: Con chỉ ăn cơm trắng và nhè rau ngay khi mẹ trộn lẫn vào cơm. Bố mẹ nên điều chỉnh bữa ăn thế nào?',
    options: [
      {
        id: 'a',
        label: 'Xay nhuyễn rau trộn giấu kín vào cơm để con ăn mà không biết',
      },
      {
        id: 'b',
        label:
          'Dùng khay chia ngăn: 80% món quen + 20% một miếng rau nhỏ ở ngăn riêng kèm “bát không cảm ơn”',
      },
      {
        id: 'c',
        label: 'Bắt con ngồi bàn tới khi ăn hết phần rau mới cho đứng dậy',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Không ép ăn hay giấu đồ ăn vào món cũ vì dễ làm con mất tin tưởng và nôn ọe. Khay chia 80/20 giữ sự an toàn giác quan và cho con quyền làm quen dần.',
    relatedMaterialId: 'sol-gi-2',
    relatedMaterialTitle: 'Làm quen 6 nấc không ép ăn (SOS Feeding) & Khay 80/20',
  },
  {
    id: 'q-food-chaining',
    prompt:
      'Câu 2: Con đang thích ăn khoai tây chiên giòn, cách áp dụng Nối chuỗi thực phẩm (Food Chaining) sang cà rốt nào đúng nhất?',
    options: [
      {
        id: 'a',
        label: 'Chuyển thẳng từ khoai tây chiên sang súp cà rốt mềm ấm',
      },
      {
        id: 'b',
        label:
          'Giữ hình que và độ giòn quen: Khoai tây chiên → Khoai tây nướng giòn → Khoai lang nướng que → Cà rốt nướng que',
      },
      {
        id: 'c',
        label: 'Đổi cùng lúc cả hình dạng, màu sắc và gia vị trong 1 bữa',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Nguyên tắc Food Chaining là mỗi lần chỉ đổi đúng 1 đặc tính nhỏ và giữ kết cấu quen thuộc (giòn, dạng que) để hệ thần kinh con dễ chấp nhận.',
    relatedMaterialId: 'sol-gi-3',
    relatedMaterialTitle: 'Nối chuỗi thực phẩm (Food Chaining)',
  },
  {
    id: 'q-learning-bowl',
    prompt:
      'Câu 3: Trong bữa tối, con chịu đưa miếng bí đỏ lên môi liếm thử rồi nhả ra “bát học hỏi”. Điều này có ý nghĩa gì?',
    options: [
      {
        id: 'a',
        label: 'Đây là bước tiến tích cực ở nấc 5 (chạm/nếm thử), bố mẹ khen ngay và không ép nuốt',
      },
      {
        id: 'b',
        label: 'Thất bại hoàn toàn vì con chưa nuốt, cần trừ 1 sao để con cố hơn',
      },
      {
        id: 'c',
        label: 'Dừng cho con nhìn thấy bí đỏ vĩnh viễn từ hôm sau',
      },
    ],
    correctOptionId: 'a',
    explanation:
      'Nếm thử rồi nhả vào “bát học hỏi” là nấc 5 trong 6 nấc SOS Feeding. Tuyệt đối không trừ sao phạt; cần lặp lại tiếp xúc nhẹ nhàng 10–15 lần.',
    relatedMaterialId: 'sol-gi-2',
    relatedMaterialTitle: 'Làm quen 6 nấc không ép ăn (SOS Feeding) & Khay 80/20',
  },
  {
    id: 'q-meal-posture',
    prompt:
      'Câu 4: Chuẩn bị môi trường và tư thế ngồi nào hỗ trợ con nhai nuốt tốt và tập trung nhất trong bữa ăn?',
    options: [
      {
        id: 'a',
        label: 'Mở TV hoạt hình để con há miệng đút nhanh hơn',
      },
      {
        id: 'b',
        label:
          'Tắt TV/điện thoại, giảm mùi nồng & tiếng ồn, cho con ngồi tư thế 90–90–90 có điểm kê chân vững',
      },
      {
        id: 'c',
        label: 'Cho con vừa chạy chơi vừa chạy theo đút từng thìa',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Tư thế 90–90–90 với điểm kê chân vững giúp ổn định cơ hàm khi nhai nuốt; tắt màn hình giúp não con tiếp nhận tín hiệu vị giác và cảm giác no thật.',
    relatedMaterialId: 'sol-gi-1',
    relatedMaterialTitle: 'Tư thế 90–90–90, Bữa ăn không màn hình & Cắt táo bón',
  },
  {
    id: 'q-red-flags',
    prompt:
      'Câu 5: Khi nào bố mẹ cần đưa con đi khám Bác sĩ Nhi tiêu hóa / Dinh dưỡng hoặc chuyên viên OT/SLP?',
    options: [
      {
        id: 'a',
        label: 'Chỉ cần con từ chối 1 loại rau trong 2 ngày đầu làm quen',
      },
      {
        id: 'b',
        label:
          'Khi con ăn dưới 10–15 món, bỏ hẳn một nhóm chất, chậm tăng cân/sụt cân, hay nôn ói hoặc táo bón kéo dài trên 2 tuần',
      },
      {
        id: 'c',
        label: 'Không bao giờ cần đi khám vì kén ăn sẽ tự hết',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Trẻ kén ăn cực độ dễ thiếu vi chất và có nguy cơ táo bón cao gấp 3,9 lần; các dấu hiệu cờ đỏ trên cần được bác sĩ và chuyên viên trị liệu đánh giá sớm.',
    relatedMaterialId: 'sol-gi-1',
    relatedMaterialTitle: 'Tư thế 90–90–90, Bữa ăn không màn hình & Cắt táo bón',
  },
];
