import coverImg from '@/assets/craft-tools/cover.webp';
import clockUnifiedImg from '@/assets/craft-tools/clock-morning-noon-night.webp';
import pecsGuideImg from '@/assets/craft-tools/pecs-step-2.webp';
import capsGuideImg from '@/assets/craft-tools/caps-step-3.webp';
import sensoryGuideImg from '@/assets/craft-tools/sensory-step-2.webp';
import scheduleGuideImg from '@/assets/craft-tools/schedule-step-1.webp';

export type CraftBookAccent = 'sky' | 'peach' | 'mint' | 'lavender' | 'butter';

export interface CraftToolStep {
  stepNumber: 1 | 2 | 3;
  title: string;
  detail: string;
}

export interface HandmadeCraftTool {
  id: string;
  pageNumber: number;
  title: string;
  shortLabel: string;
  duration: string;
  accent: CraftBookAccent;
  goal: string;
  heroImage: string;
  heroImageAlt: string;
  materials: readonly string[];
  steps: readonly CraftToolStep[];
  parentTip: string;
}

export const HANDMADE_TOOLS_COVER_IMAGE = coverImg;

export const HANDMADE_CRAFT_TOOLS: readonly HandmadeCraftTool[] = [
  {
    id: 'paper-plate-clock',
    pageNumber: 1,
    title: 'Đồng hồ sinh hoạt bằng đĩa giấy',
    shortLabel: 'Giờ sinh hoạt',
    duration: '~15 phút',
    accent: 'peach',
    goal: 'Giúp con nhận biết khung giờ Sáng – Trưa – Tối và số 1–12 qua màu sắc dịu mắt trên đĩa giấy.',
    heroImage: clockUnifiedImg,
    heroImageAlt: 'Bố mẹ vẽ số 1 đến 12 và tô 3 vùng màu dịu Sáng, Trưa, Tối lên đồng hồ đĩa giấy',
    materials: [
      '1 đĩa giấy trắng',
      'Bút dạ đen & bút màu',
      'Bìa màu cắt 2 kim',
      '1 ghim cánh bướm',
      'Kéo đầu tròn',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Chia 3 vùng Sáng – Trưa – Tối',
        detail:
          'Chia lòng đĩa thành 3 mảng màu dịu: vàng nhạt (Sáng + mặt trời), xanh dương (Trưa + đám mây) và tím nhạt (Tối + trăng sao).',
      },
      {
        stepNumber: 2,
        title: 'Viết số 1–12 quanh viền đĩa',
        detail:
          'Dùng bút dạ đen viết đều 12 số quanh mép đĩa trắng theo đúng chiều kim đồng hồ để con dễ nhìn theo.',
      },
      {
        stepNumber: 3,
        title: 'Gắn 2 kim bìa màu vào tâm',
        detail:
          'Cắt 1 kim ngắn và 1 kim dài bằng bìa màu, đục lỗ nhỏ ở tâm đĩa nối bằng ghim cánh bướm rồi cùng con xoay kim báo giờ.',
      },
    ],
    parentTip: 'Đặt đồng hồ ngang tầm mắt con tại bàn học và chỉ báo trước 5 phút khi đổi việc.',
  },
  {
    id: 'pecs-picture-cards',
    pageNumber: 2,
    title: 'Thẻ tranh giao tiếp sinh hoạt',
    shortLabel: 'Giao tiếp thẻ',
    duration: '~20 phút',
    accent: 'sky',
    goal: 'Hỗ trợ con bày tỏ nhu cầu (uống nước, ăn, chơi, nghỉ) bằng cách chỉ hoặc đưa thẻ.',
    heroImage: pecsGuideImg,
    heroImageAlt:
      'Bố mẹ dán hình minh họa cốc nước, bát cơm, giường ngủ và quả bóng lên thẻ bìa cứng',
    materials: [
      'Bìa cứng A4',
      'Thước & bút chì',
      'Hình ảnh đồ quen thuộc',
      'Keo dán',
      'Băng keo trong',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Cắt thẻ vuông bo góc an toàn',
        detail:
          'Cắt bìa cứng thành các thẻ vuông khoảng 8×8 cm, bo tròn nhẹ 4 góc để con cầm không bị cấn tay.',
      },
      {
        stepNumber: 2,
        title: 'Dán hình quen thuộc lên thẻ',
        detail:
          'Dán mỗi thẻ 1 hình rõ ràng như cốc nước, bát cơm, giường ngủ hoặc quả bóng để con nhận diện ngay.',
      },
      {
        stepNumber: 3,
        title: 'Ép băng keo trong bảo vệ',
        detail:
          'Phủ kín hai mặt thẻ bằng băng keo trong để chống thấm nước, miết phẳng rồi cất gọn vào khay mở.',
      },
    ],
    parentTip: 'Mỗi lần chỉ đưa 2–3 thẻ sát nhu cầu lúc đó để con dễ chọn và không bị rối mắt.',
  },
  {
    id: 'bottle-cap-board',
    pageNumber: 3,
    title: 'Bảng ghép nắp chai màu sắc',
    shortLabel: 'Vận động tinh',
    duration: '~20 phút',
    accent: 'mint',
    goal: 'Rèn lực ngón tay qua thao tác cầm – đặt – vặn nắp chai và ghép đúng màu tương ứng.',
    heroImage: capsGuideImg,
    heroImageAlt:
      'Bảng bìa carton gắn các vòng tròn giấy màu và cổ chai nhựa cho bé vặn nắp đúng màu',
    materials: [
      '1 tấm bìa carton cứng',
      '6 nắp & cổ chai nhựa nhiều màu',
      'Giấy màu cắt vòng tròn',
      'Keo dán chắc',
      'Rổ nhỏ đựng nắp',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Cắt và dán vòng tròn giấy màu',
        detail:
          'Cắt 6 vòng tròn giấy màu (đỏ, vàng, xanh dương, xanh lá, cam, tím) rồi dán đều lên tấm bìa carton cứng.',
      },
      {
        stepNumber: 2,
        title: 'Gắn cổ chai nhựa vào tâm vòng màu',
        detail:
          'Cắt phần cổ chai nhựa và dán cố định chắc chắn vào giữa mỗi vòng giấy màu trên bảng bìa.',
      },
      {
        stepNumber: 3,
        title: 'Cùng con chọn và vặn nắp đúng màu',
        detail:
          'Đựng nắp chai trong rổ nhỏ bên cạnh. Gợi ý con nhặt từng nắp, tìm vòng cùng màu và xoay vặn nhẹ.',
      },
    ],
    parentTip: 'Nên vặn lỏng sẵn nửa vòng ở vài buổi đầu để con dễ thành công và thấy hứng thú.',
  },
  {
    id: 'calm-sensory-bottle',
    pageNumber: 4,
    title: 'Chai cảm giác lấp lánh',
    shortLabel: 'Thư giãn giác quan',
    duration: '~10 phút',
    accent: 'lavender',
    goal: 'Giúp con hạ nhiệt cảm xúc và tập trung nhẹ nhàng khi đang căng thẳng hoặc quá tải.',
    heroImage: sensoryGuideImg,
    heroImageAlt: 'Bàn tay thả hạt cườm pastel, nút áo và kim tuyến dịu vào chai nước trong suốt',
    materials: [
      '1 chai nhựa trong sạch',
      'Nước ấm',
      'Keo trong hoặc dầu em bé',
      'Hạt cườm & nút màu pastel',
      'Băng keo dán chặt nắp',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Pha nước ấm và keo trong',
        detail:
          'Đổ nước ấm vào khoảng 2/3 chai nhựa trong, thêm 2–3 thìa keo trong hoặc dầu em bé để hạt rơi chậm.',
      },
      {
        stepNumber: 2,
        title: 'Thả hạt cườm và nút màu dịu',
        detail:
          'Cho hạt cườm tròn, nút áo lớn và ít kim tuyến màu pastel vào chai, chừa một khoảng trống ở cổ chai.',
      },
      {
        stepNumber: 3,
        title: 'Đóng kín nắp và cùng quan sát',
        detail:
          'Vặn chặt nắp (dán thêm keo/băng dính quanh miệng nắp để an toàn), lắc nhẹ và cùng con đếm nhịp hạt rơi.',
      },
    ],
    parentTip: 'Không dùng quá nhiều kim tuyến sặc sỡ để hiệu ứng chuyển động chậm và dịu mắt hơn.',
  },
  {
    id: 'clothespin-schedule',
    pageNumber: 5,
    title: 'Thanh kẹp gỗ lịch trình “Trước – Sau”',
    shortLabel: 'Chuyển tiếp việc',
    duration: '~15 phút',
    accent: 'butter',
    goal: 'Báo trước việc sắp tới và tạo cảm giác hoàn thành khi con tự kẹp thẻ sang ô Đã xong.',
    heroImage: scheduleGuideImg,
    heroImageAlt:
      'Bàn tay vẽ trang trí thanh bìa carton chia hai màu xanh bạc hà và xanh trời kèm kẹp gỗ',
    materials: [
      '1 thanh bìa carton dài',
      'Giấy màu 2 tông dịu',
      '4–6 kẹp gỗ phơi đồ',
      'Thẻ tranh việc nhỏ',
      'Bút màu',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Chia thanh bìa 2 vùng rõ ràng',
        detail:
          'Dán 2 màu pastel cho 2 nửa thanh bìa (bên trái: “Đang làm / Trước”, bên phải: “Tiếp theo / Sau”).',
      },
      {
        stepNumber: 2,
        title: 'Chuẩn bị kẹp gỗ dễ cầm nắm',
        detail:
          'Chọn kẹp gỗ nhẵn mịn, thử độ mở kẹp trước để đảm bảo tay con bóp nhẹ là kẹp mở được.',
      },
      {
        stepNumber: 3,
        title: 'Kẹp thẻ và chuyển thẻ khi xong',
        detail:
          'Kẹp 2 thẻ việc ngắn lên thanh. Khi hoàn tất việc đầu tiên, cùng con bóp kẹp gỡ thẻ cho vào hộp Đã xong.',
      },
    ],
    parentTip: 'Chỉ gắn tối đa 2–3 thẻ mỗi lượt để con nhìn rõ việc ngay trước mắt.',
  },
] as const;
