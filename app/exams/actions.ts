'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getEmail } from '@/lib/session';
import { answerIndex, FREE_LIMIT, normalizeSubjectId, TRACKS } from '@/lib/rules.mjs';
import { loadAccess, unlocked, canAccessQuestion, NO_ACCESS } from '@/lib/access';
import { tutorEnabled } from '@/lib/ai/client';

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
  tutorEnabled?: boolean;
  paymentStatus: 'none' | 'pending' | 'approved'; 
  error: string | null;
}

function failure(error: string): ExamQuestionsResponse {
  return { questions: [], isUnlocked: false, hasPremium: false, paymentStatus: 'none', error };
}

export async function getExamQuestions(target: string, filter: { subject?: string; mistakes?: boolean } = {}): Promise<ExamQuestionsResponse> {
  if (!TRACKS.includes(target)) return failure('Unknown exam track.');

  try {
    const email = await getEmail();
    const access = await loadAccess(email);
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

    // Practice sets hold only questions this student may see, numbered from 1.
    let list = questions;
    if (filter.subject || filter.mistakes) {
      list = questions.filter((q) => !q.isPremium);
      if (filter.subject) list = list.filter((q) => normalizeSubjectId(q.subject) === filter.subject);
      if (filter.mistakes) {
        if (!email) return failure('Sign in to review your mistakes.');
        const wrong = await supabaseAdmin().from('question_answers').select('question_id').eq('user_email', email).eq('is_correct', false);
        if (wrong.error) throw wrong.error;
        const ids = new Set((wrong.data ?? []).map((row) => String(row.question_id)));
        list = list.filter((q) => ids.has(String(q.id)));
      }
      if (!list.length) return failure(filter.mistakes ? 'No mistakes to review here. Nice work!' : 'No questions for this subject in your current plan.');
      list = list.map((q, i) => ({ ...q, questionNumber: i + 1 }));
    }

    return { questions: list, isUnlocked, hasPremium: isUnlocked, paymentStatus: access.paymentStatus, tutorEnabled: tutorEnabled(), error: null };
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

    if (!(await canAccessQuestion(email, q))) return { saved: false };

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
