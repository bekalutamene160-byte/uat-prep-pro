export interface ExamQuestion {
  id: string;
  question: string;
  subject: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  proTip?: string;
  isPremium?: boolean;
}
