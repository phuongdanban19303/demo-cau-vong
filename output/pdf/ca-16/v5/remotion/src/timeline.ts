import lipSyncData from './lipSync.json';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const TIMELINE_V4 = {
  // Scene 1: Wide playground — ball bounces in, An catches & hugs it, slows walk toward Cô
  ballCatchFrame: 34, // 1.13s
  walkStartFrame: 38, // 1.27s
  teacherTurnStart: 88, // 2.93s (action match into Scene 2!)

  // Scene 2: Medium two-shot — Cô leans in and asks right as she turns to An
  askCutFrame: 106, // 3.53s
  teacherAskStart: 108, // 3.60s ("An ơi, con thấy thế nào?" = 1.757s = 53f -> ends f161)
  teacherAskEnd: 161, // 5.37s

  // Scene 3: Sustained Medium Close-Up of An — ONE continuous shot + ONE continuous audio take!
  anCutFrame: 172, // 5.73s
  anAudioStart: 174, // 5.80s (v4-an-full.mp3 = 4.113s = 124f -> ends f298 = 9.93s)
  anPauseStart: 198, // 6.60s (after "Con khỏe ạ", shoulders drop + eyes look down at ball!)
  anTiredStart: 215, // 7.17s ("À, con hơi mệt.")
  anNeedStart: 258, // 8.60s ("Con muốn ngồi nghỉ một lát.")
  benchIconCue: 268, // 8.93s (exact keyword "ngồi nghỉ" -> Bench icon enters softly!)
  anAudioEnd: 298, // 9.93s

  // Scene 4: Medium-wide — Cô replies & points to bench, both walk over, sit down, An sets ball by feet
  replyCutFrame: 306, // 10.20s
  teacherReplyStart: 308, // 10.27s ("Ừ, mình ngồi nghỉ nhé." = 1.666s = 50f -> ends f358)
  teacherPointStart: 318, // 10.60s (Cô looks at An then gestures clearly toward the bench)
  teacherReplyEnd: 358, // 11.93s
  walkToBenchStart: 358, // 11.93s
  walkToBenchEnd: 414, // 13.80s
  sitStart: 414, // 13.80s
  sitEnd: 430, // 14.33s
  placeBallStart: 432, // 14.40s
  ballTouchFloorFrame: 446, // 14.87s (exact frame ball touches ground beside An's sneakers!)
  placeBallEnd: 452, // 15.07s (hands open & begin retracting after ball touches floor)
  placeBallRetractEnd: 460, // 15.33s (hands settled calmly on An's lap)

  // Scene 5: Calm steady bench frame — closing invitation + ~4s quiet thinking time
  closingCutFrame: 462, // 15.40s
  closingAudioStart: 470, // 15.67s ("Còn con, bây giờ con thấy thế nào?" = 2.386s = 72f -> ends f542)
  closingAudioEnd: 542, // 18.07s
  totalFrames: 660, // 22.00s

  // Preview slice: from An hugging ball walking toward Cô through "Con muốn ngồi nghỉ một lát."
  previewFrom: 34,
  previewDuration: 274, // f34 -> f308 (9.13s)
} as const;

export interface SubtitleCueV4 {
  start: number;
  end: number;
  role: string;
  roleTone: 'neutral' | 'teacher' | 'child' | 'prompt';
  lines: string[];
}

export const SUBTITLE_CUES_V4: SubtitleCueV4[] = [
  {
    start: 106,
    end: 172,
    role: 'Cô giáo',
    roleTone: 'teacher',
    lines: ['“An ơi, con thấy thế nào?”'],
  },
  {
    start: 172,
    end: 215,
    role: 'An',
    roleTone: 'child',
    lines: ['“Con khỏe ạ…”'],
  },
  {
    start: 215,
    end: 258,
    role: 'An',
    roleTone: 'child',
    lines: ['“À, con hơi mệt.”'],
  },
  {
    start: 258,
    end: 306,
    role: 'An',
    roleTone: 'child',
    lines: ['“À, con hơi mệt.”', '“Con muốn ngồi nghỉ một lát.”'],
  },
  {
    start: 306,
    end: 376,
    role: 'Cô giáo',
    roleTone: 'teacher',
    lines: ['“Ừ, mình ngồi nghỉ nhé.”'],
  },
  {
    start: 462,
    end: 660,
    role: 'Đến lượt con',
    roleTone: 'prompt',
    lines: ['Còn con, bây giờ con thấy thế nào?'],
  },
];

type ClipKey = keyof typeof lipSyncData.envelopes;

export function getMouthOpen(clip: ClipKey, frame: number, startFrame: number): number {
  const idx = frame - startFrame;
  const arr = lipSyncData.envelopes[clip];
  if (idx < 0 || idx >= arr.length) return 0;
  return arr[idx];
}
