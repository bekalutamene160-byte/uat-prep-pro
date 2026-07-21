'use server';

import { createClient } from '@supabase/supabase-js';
import { getServerSession } from 'next-auth';
import { authOptions } from "@/lib/auth";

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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseKey = (serviceKey && serviceKey.length > 100) ? serviceKey : anonKey;

const supabase = (supabaseUrl && supabaseKey) 
  ? createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } })
  : null;

export async function getExamQuestions(target: string): Promise<ExamQuestionsResponse> {
  if (!supabase) {
    return { 
      questions: [], 
      isUnlocked: false,
      hasPremium: false,
      paymentStatus: 'none',
      error: "Environment variables are missing." 
    };
  }

  try {
    const session = await getServerSession(authOptions);
    let hasUnlocked = false;
    let paymentStatus: 'none' | 'pending' | 'approved' = 'none';

    if (session?.user?.email) {
      const userEmail = session.user.email.toLowerCase().trim();
      const currentTarget = target.toLowerCase().trim();

      const { data: purchases } = await supabase
        .from('purchases')
        .select('status')
        .eq('user_email', userEmail)
        .in('plan_type', [currentTarget, 'bundle']);

      if (purchases && purchases.length > 0) {
        const approvedStatuses = ['approved', 'success', 'verified', 'completed'];
        const pendingStatuses = ['pending', 'processing', 'submitted', 'reviewing'];
        const systemStatuses = purchases.map(p => p.status?.toLowerCase().trim());

        if (systemStatuses.some(status => approvedStatuses.includes(status))) {
          hasUnlocked = true;
          paymentStatus = 'approved';
        } else if (systemStatuses.some(status => pendingStatuses.includes(status))) {
          paymentStatus = 'pending';
        }
      }
    }

    // Explicitly pulls layout fields from Supabase schema
    const { data, error } = await supabase
      .from('questions')
      .select('id, category, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, pro_tip, passage_title, passage_text, q_type')
      .eq('exam_target', target)
      .order('id', { ascending: true }); 

    if (error) {
      console.error("Supabase API Error:", error.message);
      return { questions: [], isUnlocked: false, hasPremium: false, paymentStatus: 'none', error: error.message };
    }

    if (!data || data.length === 0) {
      return { questions: [], isUnlocked: false, hasPremium: false, paymentStatus: 'none', error: "No data found" };
    }

    // =========================================================================
    // PRODUCTION SELF-HEALING ENGINE: BOUNDED CONTEXTUAL PASSAGE MAPPING
    // =========================================================================
    const resolvedPassages = new Array(data.length).fill(null);
    const globalPassageTitleMap = new Map<string, string>();

    // 1. Unified Registry Phase: Map every single valid text instance to its title
    data.forEach((q: any) => {
      const title = q.passage_title?.toString().trim();
      const text = q.passage_text?.toString().trim();
      if (title && text) {
        globalPassageTitleMap.set(title.toLowerCase(), text);
      }
    });

    // 2. Sliding Window Resolution Phase (Isolates clusters & halts infinite bleeding)
    const uniqueCategories = Array.from(new Set(data.map((q: any) => q.category?.toString().trim().toLowerCase() || "")));
    const MAX_CLUSTER_SPREAD = 7; // Passages do not bleed past 7 contiguous questions without verification

    uniqueCategories.forEach(cat => {
      // Forward Scan: Propagates anchor texts down to questions sharing titles or close spacing
      let currentText = "";
      let currentTitle = "";
      let stepsSinceLastAnchor = 0;

      for (let i = 0; i < data.length; i++) {
        const q = data[i];
        const itemCat = q.category?.toString().trim().toLowerCase() || "";
        if (itemCat !== cat) continue;

        const explicitText = q.passage_text?.toString().trim();
        const explicitTitle = q.passage_title?.toString().trim();

        if (explicitText || explicitTitle) {
          stepsSinceLastAnchor = 0;
          if (explicitText) {
            currentText = explicitText;
            currentTitle = explicitTitle || currentTitle || "";
          } else if (explicitTitle) {
            currentTitle = explicitTitle;
            currentText = globalPassageTitleMap.get(explicitTitle.toLowerCase()) || "";
          }
        } else {
          stepsSinceLastAnchor++;
          if (stepsSinceLastAnchor > MAX_CLUSTER_SPREAD) {
            currentText = "";
            currentTitle = "";
          }
        }

        if (currentText) {
          resolvedPassages[i] = { text: currentText, title: currentTitle || undefined };
        }
      }

      // Backward Scan: Catches clusters where the full block text was stored at the end of the chain
      currentText = "";
      currentTitle = "";
      stepsSinceLastAnchor = 0;

      for (let i = data.length - 1; i >= 0; i--) {
        const q = data[i];
        const itemCat = q.category?.toString().trim().toLowerCase() || "";
        if (itemCat !== cat) continue;

        const explicitText = q.passage_text?.toString().trim();
        const explicitTitle = q.passage_title?.toString().trim();

        if (explicitText || explicitTitle) {
          stepsSinceLastAnchor = 0;
          if (explicitText) {
            currentText = explicitText;
            currentTitle = explicitTitle || currentTitle || "";
          } else if (explicitTitle) {
            currentTitle = explicitTitle;
            currentText = globalPassageTitleMap.get(explicitTitle.toLowerCase()) || "";
          }
        } else {
          stepsSinceLastAnchor++;
          if (stepsSinceLastAnchor > MAX_CLUSTER_SPREAD) {
            currentText = "";
            currentTitle = "";
          }
        }

        if (currentText && !resolvedPassages[i]) {
          resolvedPassages[i] = { text: currentText, title: currentTitle || undefined };
        }
      }
    });

    // =========================================================================
    // DATA TRANSLATION LAYER
    // =========================================================================
    const formattedQuestions: Question[] = data.map((q: any, index: number) => {
      const questionNum = index + 1;
      const isPremium = hasUnlocked ? false : questionNum > 50;

      const cleanAnswer = q.correct_answer?.toString().trim().toLowerCase() || "";
      let mappedIndex = 0;
      if (cleanAnswer === "a" || cleanAnswer.endsWith("_a")) mappedIndex = 0;
      else if (cleanAnswer === "b" || cleanAnswer.endsWith("_b")) mappedIndex = 1;
      else if (cleanAnswer === "c" || cleanAnswer.endsWith("_c")) mappedIndex = 2;
      else if (cleanAnswer === "d" || cleanAnswer.endsWith("_d")) mappedIndex = 3;

      const choices = [
        q.option_a?.toString() || "",
        q.option_b?.toString() || "",
        q.option_c?.toString() || "",
        q.option_d?.toString() || ""
      ];

      // Absolute resolution cascade: Local fields -> Global Title Map -> Structural Proximity Array
      const explicitTitle = q.passage_title?.toString().trim() || undefined;
      let finalPassage = q.passage_text?.toString().trim() || undefined;
      let finalTitle = explicitTitle;

      if (!finalPassage && explicitTitle && globalPassageTitleMap.has(explicitTitle.toLowerCase())) {
        finalPassage = globalPassageTitleMap.get(explicitTitle.toLowerCase());
      } else if (!finalPassage && resolvedPassages[index]) {
        finalPassage = resolvedPassages[index].text;
        finalTitle = finalTitle || resolvedPassages[index].title;
      }

      const cleanType = q.q_type?.toString().trim() || "Standard";
      const fallBackSubject = questionNum % 2 === 0 ? "Verbal Reasoning" : "Quantitative Aptitude";

      if (!isPremium) {
        return {
          id: q.id,
          subject: q.category || fallBackSubject,
          question: q.question_text || "",
          options: choices,
          correctIndex: mappedIndex,
          explanation: q.explanation || "Detailed solution available.",
          proTip: q.pro_tip || "",
          questionNumber: questionNum,
          passage: finalPassage,   
          passageTitle: finalTitle,
          q_type: cleanType,
          isPremium: false
        };
      }

      // Secure payload scrubbing for premium locked levels
      return {
        id: q.id,
        subject: q.category || fallBackSubject,
        question: q.question_text || "",
        options: choices,
        correctIndex: 0, 
        explanation: "Premium Content Locked", 
        proTip: "", 
        questionNumber: questionNum,
        passage: finalPassage ? "Premium Passage Content Locked" : undefined,
        passageTitle: finalTitle ? "Premium Content Locked" : undefined,
        q_type: cleanType,
        isPremium: true, 
      };
    });

    return { 
      questions: formattedQuestions, 
      isUnlocked: hasUnlocked, 
      hasPremium: hasUnlocked, 
      paymentStatus: paymentStatus, 
      error: null 
    };

  } catch (err: any) {
    console.error("Critical server error:", err.message);
    return { questions: [], isUnlocked: false, hasPremium: false, paymentStatus: 'none', error: err.message };
  }
}

// =========================================================================
// NEW: SECURE PAYMENT STATUS SYNC FOR CLIENT COMPONENTS
// =========================================================================
export async function getUserPaymentStatus() {
  if (!supabase) {
    return { hasAAU: false, hasAASTU: false, hasBundle: false, paymentStatus: 'none' };
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return { hasAAU: false, hasAASTU: false, hasBundle: false, paymentStatus: 'none' };
    }

    const userEmail = session.user.email.toLowerCase().trim();
    const { data: purchases } = await supabase
      .from('purchases')
      .select('status, plan_type')
      .eq('user_email', userEmail);

    if (!purchases || purchases.length === 0) {
      return { hasAAU: false, hasAASTU: false, hasBundle: false, paymentStatus: 'none' };
    }

    let hasAAU = false, hasAASTU = false, hasBundle = false;
    let paymentStatus: 'none' | 'pending' | 'approved' = 'none';

    const approvedStatuses = ['approved', 'success', 'verified', 'completed'];
    const pendingStatuses = ['pending', 'processing', 'submitted', 'reviewing'];

    for (const p of purchases) {
      const status = p.status?.toLowerCase().trim();
      const plan = p.plan_type?.toLowerCase().trim();

      if (approvedStatuses.includes(status)) {
        paymentStatus = 'approved';
        if (plan === 'bundle') hasBundle = true;
        if (plan === 'aau' || hasBundle) hasAAU = true;
        if (plan === 'aastu' || hasBundle) hasAASTU = true;
      } else if (pendingStatuses.includes(status)) {
        if (paymentStatus !== 'approved') {
          paymentStatus = 'pending';
        }
      }
    }

    return { hasAAU, hasAASTU, hasBundle, paymentStatus };
  } catch (e) {
    console.error("Error fetching user payment status:", e);
    return { hasAAU: false, hasAASTU: false, hasBundle: false, paymentStatus: 'none' };
  }
}