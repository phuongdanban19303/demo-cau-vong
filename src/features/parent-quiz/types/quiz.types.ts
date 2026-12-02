export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  relatedMaterialId: string;
  relatedMaterialTitle: string;
}

export interface QuizQuestionFeedback {
  questionId: string;
  isCorrect: boolean;
  selectedOptionId: string | null;
  correctOptionId: string;
  explanation: string;
  relatedMaterialId: string;
  relatedMaterialTitle: string;
}

export interface QuizEvaluationResult {
  totalCount: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
  passThreshold: number;
  feedback: QuizQuestionFeedback[];
}
