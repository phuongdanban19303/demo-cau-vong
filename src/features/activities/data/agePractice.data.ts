import type { ChildAgeGroup } from '@/types/care';

export const PRACTICE_AGE_GROUPS: readonly ChildAgeGroup[] = ['2-4', '4-6', '6-8'];

export interface AgePracticeLesson {
  activityId: string;
  title: string;
  caption: string;
  instruction: string;
}

const LESSONS: Record<ChildAgeGroup, readonly AgePracticeLesson[]> = {
  '2-4': [
    {
      activityId: 'comm-what-to-play',
      title: 'Chọn đồ chơi',
      caption: 'Chỉ hoặc chạm để chọn',
      instruction:
        'Đặt hai đồ chơi con quen trước mặt. Đợi con nhìn, chỉ, chạm hoặc trả lời bằng thẻ, rồi đưa đúng món con chọn.',
    },
    {
      activityId: 'cog-match-socks',
      title: 'Ghép hai chiếc tất',
      caption: 'Tìm một chiếc giống mẫu',
      instruction:
        'Đặt một chiếc tất mẫu cạnh hai lựa chọn khác nhau rõ ràng. Làm mẫu một lần nếu con cần rồi mời con ghép đôi.',
    },
    {
      activityId: 'motor-gross-roll-ball',
      title: 'Lăn bóng gần',
      caption: 'Lăn bóng mềm tới bố mẹ',
      instruction:
        'Ngồi gần con trên sàn, hai chân mở làm đích. Làm mẫu lăn quả bóng mềm rồi mời con thử.',
    },
    {
      activityId: 'self-care-shoes',
      title: 'Đặt giày lên kệ',
      caption: 'Tập một bước khi về nhà',
      instruction:
        'Đặt giày ở gần ngăn thấp. Chỉ vào đúng ngăn hoặc dùng hình chiếc giày để con đặt vào.',
    },
    {
      activityId: 'social-peekaboo',
      title: 'Chơi ú òa',
      caption: 'Chơi một lượt cùng bố mẹ',
      instruction:
        'Bố mẹ che mặt mình bằng tay rồi mở ra chậm. Dừng lại để con báo muốn chơi tiếp bằng cử chỉ, âm thanh hoặc thẻ.',
    },
  ],
  '4-6': [
    {
      activityId: 'comm-point-need',
      title: 'Xin món con thích',
      caption: 'Chọn và bày tỏ yêu cầu',
      instruction:
        'Mời con chọn một món rồi dùng cử chỉ, thẻ hoặc lời để xin món đó. Đáp lại phương thức con đang dùng thoải mái.',
    },
    {
      activityId: 'cog-sort-two-baskets',
      title: 'Chia đồ vào hai giỏ',
      caption: 'Phân loại theo một đặc điểm',
      instruction:
        'Để một vật mẫu vào mỗi giỏ rồi mời con phân loại vài món theo một đặc điểm, chẳng hạn bóng và xe.',
    },
    {
      activityId: 'motor-fine-sticker',
      title: 'Bóc và dán hình',
      caption: 'Phối hợp hai bước liên tiếp',
      instruction:
        'Chọn miếng dán đủ to. Mời con bóc rồi dán vào ô. Bố mẹ có thể nhấc sẵn một mép nếu con cần.',
    },
    {
      activityId: 'self-care-wash-hands',
      title: 'Tập rửa tay',
      caption: 'Làm theo thẻ trình tự',
      instruction:
        'Đặt thẻ cạnh bồn rửa. Mời con nhìn và làm từng bước với nước, xà phòng rồi lau khô. Hỗ trợ ở bước con cần.',
    },
    {
      activityId: 'social-turn-ball',
      title: 'Bóng đến lượt ai?',
      caption: 'Đổi lượt với tín hiệu rõ',
      instruction:
        'Dùng thẻ hoặc lời ngắn để báo lượt người chơi. Thử đổi lượt vài lần rồi để con chọn chơi tiếp hay nghỉ.',
    },
  ],
  '6-8': [
    {
      activityId: 'comm-greet-wave',
      title: 'Chào và mở lời',
      caption: 'Thử với hai người quen',
      instruction:
        'Cùng con chọn cách chào phù hợp, như vẫy tay, dùng thẻ hoặc nói. Nếu con thoải mái, mời con thêm một câu hỏi hoặc thẻ để bắt đầu trò chuyện.',
    },
    {
      activityId: 'cog-memory-hide',
      title: 'Nhớ chỗ giấu đồ',
      caption: 'Tìm đồ sau một khoảng dừng',
      instruction:
        'Cho con thấy đồ vật được giấu dưới một trong vài chiếc khăn. Dừng ngắn rồi mời con tìm hoặc chỉ vị trí để bố mẹ mở.',
    },
    {
      activityId: 'motor-gross-throw-basket',
      title: 'Ném bóng vào rổ',
      caption: 'Tự chọn khoảng cách vừa sức',
      instruction:
        'Đặt hai vạch gần và xa, dùng bóng mềm. Để con chọn vạch rồi thử lại ở vạch khác nếu con muốn.',
    },
    {
      activityId: 'self-care-tidy-toys',
      title: 'Tự dọn góc chơi',
      caption: 'Dọn theo danh sách hình ảnh',
      instruction:
        'Cùng lập danh sách hình ảnh: gom đồ, xếp vào chỗ, kiểm tra lại. Mời con tự xem thẻ và làm những bước con sẵn sàng.',
    },
    {
      activityId: 'social-build-block',
      title: 'Cùng xây một tháp',
      caption: 'Bàn cách làm rồi đổi lượt',
      instruction:
        'Cùng chọn hình tháp và phân lượt. Bố mẹ và con có thể trao đổi bằng lời, chỉ tay hoặc thẻ để quyết định khối tiếp theo.',
    },
  ],
};

const PRACTICE_PROMPTS: Record<ChildAgeGroup, string> = {
  '2-4': 'Làm mẫu một bước, dùng đồ quen thuộc và chờ con phản hồi.',
  '4-6': 'Chia bài thành hai bước ngắn, dùng thẻ hình để gợi ý khi cần.',
  '6-8': 'Để con tự chọn cách làm, dùng thẻ nhắc khi cần rồi thử ở một tình huống quen khác.',
};

const PRACTICE_ACTIVITY_IDS = new Set(
  Object.values(LESSONS).flatMap((lessons) => lessons.map((lesson) => lesson.activityId))
);

export function getAgePracticeLessons(ageGroup: ChildAgeGroup): readonly AgePracticeLesson[] {
  return LESSONS[ageGroup];
}

export function getPracticeLevelInstruction(ageGroup: ChildAgeGroup): string {
  return PRACTICE_PROMPTS[ageGroup];
}

export function getActivityPracticeInstruction(
  activityId: string | undefined,
  ageGroup: ChildAgeGroup
): string | undefined {
  if (!activityId || !PRACTICE_ACTIVITY_IDS.has(activityId)) {
    return undefined;
  }
  return (
    LESSONS[ageGroup]?.find((lesson) => lesson.activityId === activityId)?.instruction ??
    getPracticeLevelInstruction(ageGroup)
  );
}
