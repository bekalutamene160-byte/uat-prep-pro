import { supabase } from './supabase';
import type { ExamQuestion } from '@/types/exam';

export const AAU_QUESTIONS: ExamQuestion[] = [
  {
    id: 'aau-q1',
    question: 'Sample AAU admission question text here?',
    subject: 'General Knowledge',
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctIndex: 0,
    explanation: 'This is the correct option because it matches the key concept.',
    proTip: 'Review the core idea before choosing an answer.',
    isPremium: false,
  },
];

export const AASTU_QUESTIONS: ExamQuestion[] = [
  {
    id: 'aastu-q1',
    question: 'Sample AASTU admission question text here?',
    subject: 'STEM',
    options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
    correctIndex: 2,
    explanation: 'This is the correct option because it matches the key concept.',
    proTip: 'Work through the problem step by step.',
    isPremium: false,
  },
];
