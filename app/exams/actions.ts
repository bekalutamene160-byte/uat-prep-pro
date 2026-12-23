'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getEmail } from '@/lib/session';
import { accessFrom, answerIndex, FREE_LIMIT, TRACKS } from '@/lib/rules.mjs';

export interface Question {
  id: string | number;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  proTip: string;
  isPremium: boolean;
  questionNumber: number;
  passage?: string;      
  passageTitle?: string; 
  q_type?: string;       
}

export interface ExamQuestionsResponse {
  questions: Question[];
  isUnlocked: boolean;
  hasPremium: boolean;
  paymentStatus: 'none' | 'pending' | 'approved'; 
  error: string | null;
}

const NO_ACCESS = { hasAAU: false, hasAASTU: false, hasBundle: false, paymentStatus: 'none' as const };

async function loadAccess(email: string | null) {
  if (!email) return NO_ACCESS;
  const { data, error } = await supabaseAdmin().from('purchases').select('status, plan_type').eq('user_email', email);
  if (error) throw error;
  return accessFrom(data ?? []) as { hasAAU: boolean; hasAASTU: boolean; hasBundle: boolean; paymentStatus: 'none' | 'pending' | 'approved' };
}

const unlocked = (access: { hasAAU: boolean; hasAASTU: boolean }, target: string) =>
  target === 'AAU' ? access.hasAAU : access.hasAASTU;

function failure(error: string): ExamQuestionsResponse {
  return { questions: [], isUnlocked: false, hasPremium: false, paymentStatus: 'none', error };
}

export async function getExamQuestions(target: string): Promise<ExamQuestionsResponse> {
  if (!TRACKS.includes(target)) return failure('Unknown exam track.');

  try {
    const access = await loadAccess(await getEmail());
    const isUnlocked = unlocked(access, target);

    const { data, error } = await supabaseAdmin()
      .from('questions')
      .select('id, category, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, pro_tip, passage_title, passage_text, q_type')
      .eq('exam_target', target)
      .order('id', { ascending: true });
    if (error) throw error;
    if (!data?.length) return failure('No questions found.');

    const passages = new Map<string, string>();
    for (const q of data) {
      if (q.passage_title && q.passage_text) passages.set(q.passage_title.trim(), q.passage_text);
    }

    const questions: Question[] = data.map((q, index) => {
      const questionNumber = index + 1;
      const base = { id: q.id, subject: q.category || 'General', questionNumber };

      // Locked questions carry no content, so nothing paid reaches the browser.
      if (!isUnlocked && questionNumber > FREE_LIMIT) {
        return { ...base, question: '', options: [], correctIndex: -1, explanation: '', proTip: '', isPremium: true };
      }

      return {
        ...base,
        question: q.question_text || '',
        options: [q.option_a, q.option_b, q.option_c, q.option_d].map((o) => String(o ?? '')),
        correctIndex: answerIndex(q.correct_answer),
        explanation: q.explanation || 'No explanation yet.',
        proTip: q.pro_tip || '',
        passage: q.passage_text || passages.get(q.passage_title?.trim() ?? ''),
        passageTitle: q.passage_title || undefined,
        q_type: q.q_type || 'Standard',
        isPremium: false,
      };
    });

    return { questions, isUnlocked, hasPremium: isUnlocked, paymentStatus: access.paymentStatus, error: null };
  } catch (err) {
    console.error('getExamQuestions failed:', err);
    return failure('Could not load questions. Please try again.');
  }
}

/** Grades on the server and stores one row per question, so progress is never overwritten by a new session. */
export async function submitAnswer(questionId: string | number, choice: number): Promise<{ saved: boolean }> {
  try {
    const email = await getEmail();
    if (!email || !Number.isInteger(choice) || choice < 0 || choice > 3) return { saved: false };

    const db = supabaseAdmin();
    const { data: q } = await db.from('questions').select('id, exam_target, category, correct_answer').eq('id', questionId).maybeSingle();
    if (!q) return { saved: false };

    if (!unlocked(await loadAccess(email), q.exam_target)) {
      const { data: free } = await db.from('questions').select('id').eq('exam_target', q.exam_target).order('id').limit(FREE_LIMIT);
      if (!free?.some((row) => row.id === q.id)) return { saved: false };
    }

    const { error } = await db.from('question_answers').upsert({
      user_email: email,
      question_id: String(q.id),
      track: q.exam_target.toLowerCase(),
      subject_id: String(q.category ?? 'general').toLowerCase().trim(),
      is_correct: answerIndex(q.correct_answer) === choice,
      answered_at: new Date().toISOString(),
    }, { onConflict: 'user_email,question_id' });
    if (error) throw error;
    return { saved: true };
  } catch (err) {
    console.error('submitAnswer failed:', err);
    return { saved: false };
  }
}

export async function getUserPaymentStatus() {
  try {
    return await loadAccess(await getEmail());
  } catch (err) {
    console.error('Error fetching payment status:', err);
    return NO_ACCESS;
  }
}
