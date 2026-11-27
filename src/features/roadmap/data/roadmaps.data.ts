import type { ProblemId } from '@/features/assessment';
import type { RoadmapDuration, TimeSlot, TimetableTask } from '../types/roadmap.types';

export const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'] as const;

export const WEEKDAY_SHORT_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export const TIME_SLOTS: Array<{ key: TimeSlot; label: string }> = [
  { key: 'morning', label: 'Sáng' },
  { key: 'afternoon', label: 'Chiều' },
  { key: 'evening', label: 'Tối' },
];

export const DURATION_WEEKS_COUNT: Record<RoadmapDuration, number> = {
  '1w': 1,
  '1m': 4,
  '2m': 8,
};

interface TaskBlueprint {
  dayIndex: number;
  slot: TimeSlot;
  title: string;
  goal: string;
  materialId: string;
  durationMinutes: number;
}

const BLUEPRINTS_BY_PROBLEM: Record<ProblemId, TaskBlueprint[]> = {
  communication: [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Ú òa & chờ ánh mắt 3s',
      goal: 'Tăng tần suất trẻ chủ động nhìn vào mắt bố mẹ khi chơi 1-1.',
      materialId: 'sol-comm-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Chỉ tay đổi thẻ PECS',
      goal: 'Thay hành vi kéo tay người lớn bằng cử chỉ chỉ tay hoặc đưa thẻ hình.',
      materialId: 'sol-comm-2',
      durationMinutes: 15,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Đọc sách & gọi tên quay đầu',
      goal: 'Tạo phản xạ quay đầu tích cực khi nghe tên gọi và bắt chước âm thanh.',
      materialId: 'sol-comm-3',
      durationMinutes: 10,
    },
    {
      dayIndex: 5,
      slot: 'morning',
      title: 'Ôn 3 lượt chơi tương tác',
      goal: 'Duy trì niềm vui giao tiếp luân phiên không ép buộc.',
      materialId: 'sol-comm-1',
      durationMinutes: 10,
    },
  ],
  repetitive: [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Dán lịch thẻ TEACCH',
      goal: 'Giúp trẻ dự đoán được 3 hoạt động chính trong ngày.',
      materialId: 'sol-rep-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Chơi ghép biến thể mới',
      goal: 'Mở rộng trò xếp hàng/xoay bánh xe thêm 1 chi tiết linh hoạt.',
      materialId: 'sol-rep-3',
      durationMinutes: 15,
    },
    {
      dayIndex: 3,
      slot: 'evening',
      title: 'Đồng hồ màu báo trước 5p',
      goal: 'Giảm phản ứng chống đối khi ngắt giờ chơi.',
      materialId: 'sol-rep-2',
      durationMinutes: 10,
    },
    {
      dayIndex: 6,
      slot: 'afternoon',
      title: 'Chuyển tiếp qua hộp Đã xong',
      goal: 'Củng cố thói quen tự cất thẻ khi hoàn thành việc.',
      materialId: 'sol-rep-1',
      durationMinutes: 10,
    },
  ],
  sensory: [
    {
      dayIndex: 1,
      slot: 'morning',
      title: 'Đẩy tường & ép sâu 10s',
      goal: 'Điều hòa cảm giác bản thể, giảm nhón chân đầu ngày.',
      materialId: 'sol-sen-2',
      durationMinutes: 10,
    },
    {
      dayIndex: 3,
      slot: 'afternoon',
      title: 'Thực hành Góc yên tĩnh',
      goal: 'Dạy trẻ tự tìm vào góc êm dịu khi thấy quá ồn hoặc chói sáng.',
      materialId: 'sol-sen-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 5,
      slot: 'evening',
      title: 'Cuộn chăn thư giãn cơ thể',
      goal: 'Giúp hệ thần kinh dịu xuống trước giờ đi ngủ.',
      materialId: 'sol-sen-2',
      durationMinutes: 10,
    },
  ],
  'feeding-gi': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Uống nước ấm & ghi Bristol',
      goal: 'Theo dõi phân và dấu hiệu đau bụng ẩn sau cáu gắt.',
      materialId: 'sol-gi-1',
      durationMinutes: 5,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Làm quen 1 mẩu món mới',
      goal: 'Cho trẻ nhìn/chạm món mới cạnh đĩa quen mà không ép ăn.',
      materialId: 'sol-gi-2',
      durationMinutes: 15,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Massage bụng chiều kim đồng hồ',
      goal: 'Hỗ trợ nhu động ruột và giảm đầy hơi buổi tối.',
      materialId: 'sol-gi-1',
      durationMinutes: 10,
    },
  ],
  'emotion-sleep': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Hít thở chậm & thẻ Muốn nghỉ',
      goal: 'Luyện phản xạ chỉ thẻ xin nghỉ trước khi quá tải.',
      materialId: 'sol-emo-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Ôn quy trình 4 bước Meltdown',
      goal: 'Giữ bình tĩnh, đảm bảo an toàn vật lý nếu trẻ có cơn căng thẳng.',
      materialId: 'sol-emo-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Tắt màn hình 45p trước ngủ',
      goal: 'Xây dựng chuỗi Tắm ấm → Đọc sách → Tắt đèn cố định.',
      materialId: 'sol-emo-2',
      durationMinutes: 15,
    },
    {
      dayIndex: 6,
      slot: 'evening',
      title: 'Duy trì nếp ngủ cuối tuần',
      goal: 'Giữ khung giờ lên giường ổn định tránh lệch nhịp sinh học.',
      materialId: 'sol-emo-2',
      durationMinutes: 15,
    },
  ],
};

export function generateTimetable(
  selectedProblemIds: ProblemId[],
  duration: RoadmapDuration
): TimetableTask[] {
  const weekCount = DURATION_WEEKS_COUNT[duration];
  const tasks: TimetableTask[] = [];
  const activeIds =
    selectedProblemIds.length > 0 ? selectedProblemIds : (['communication'] as ProblemId[]);

  for (let week = 1; week <= weekCount; week += 1) {
    activeIds.forEach((problemId, pIdx) => {
      const blueprints = BLUEPRINTS_BY_PROBLEM[problemId];
      blueprints.forEach((bp, bIdx) => {
        const dayIndex = (bp.dayIndex + pIdx + (week - 1)) % 7;
        tasks.push({
          id: `w${week}-${problemId}-${bIdx}`,
          problemId,
          materialId: bp.materialId,
          weekNumber: week,
          dayIndex,
          slot: bp.slot,
          title: bp.title,
          goal: bp.goal,
          durationMinutes: bp.durationMinutes,
          completed: false,
        });
      });
    });
  }

  return tasks;
}

export const MELTDOWN_SOS_STEPS: string[] = [
  'Bước 1 (An toàn): Di dời nhanh vật sắc nhọn hoặc dễ vỡ ra khỏi tầm tay trẻ.',
  'Bước 2 (Giảm giác quan): Hạ ánh sáng, tắt TV/nhạc, giảm tiếng ồn xung quanh.',
  'Bước 3 (Không ghì siết): Giữ khoảng cách quan sát an toàn, không quát mắng.',
  'Bước 4 (Trấn an ngắn): Nói giọng trầm với cụm 3 từ ("Mẹ ở đây", "An toàn rồi").',
];
