export type StudyAge = '2-4' | '4-6' | '6-8' | 'over-8';

export type StudyGroup =
  'communication' | 'participation' | 'understanding' | 'expression' | 'conversation' | 'everyday';

export interface StudySource {
  volume: 1 | 2;
  pages: string;
}

export interface StudyQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: StudySource;
}

export interface StudyLesson {
  id: string;
  group: StudyGroup;
  ages: StudyAge[];
  title: string;
  cardTitle?: string;
  goal: string;
  illustration: string;
  referenceCodes: string[];
  video: { src: string; poster: string };
  reading: { paragraphs: string[]; sources: StudySource[] };
  quiz: StudyQuestion[];
}
