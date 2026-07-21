export const sampleExams = [
  {
    id: "aau-natural-2026",
    title: "AAU Natural Sciences Admission Exam",
    description: "Standard entrance examination mockup for Addis Ababa University.",
    questions: Array.from({ length: 20 }, (_, index) => ({
      id: `q-${index + 1}`,
      question: `This is sample exam question number ${index + 1} for practice.`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correct_answer: "Option A",
      is_locked: index >= 15 // First 15 are free (0-14), last 5 are locked (15-19)
    }))
  }
];