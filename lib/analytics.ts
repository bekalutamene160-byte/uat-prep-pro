export interface UserAnswer {
  questionId: string;
  category: string;
  selectedAnswer: 'A' | 'B' | 'C' | 'D';
  correctAnswer: 'A' | 'B' | 'C' | 'D';
}

export interface CategoryPerformance {
  category: string;
  totalQuestions: number;
  correctCount: number;
  scorePercentage: number;
}

/**
 * Calculates student accuracy broken down by individual topic/category
 */
export function calculateTopicPerformance(answers: UserAnswer[]): Record<string, CategoryPerformance> {
  const performance: Record<string, CategoryPerformance> = {};

  answers.forEach((ans) => {
    if (!performance[ans.category]) {
      performance[ans.category] = {
        category: ans.category,
        totalQuestions: 0,
        correctCount: 0,
        scorePercentage: 0,
      };
    }

    const catStats = performance[ans.category];
    catStats.totalQuestions += 1;

    if (ans.selectedAnswer === ans.correctAnswer) {
      catStats.correctCount += 1;
    }

    catStats.scorePercentage = Math.round((catStats.correctCount / catStats.totalQuestions) * 100);
  });

  return performance;
}