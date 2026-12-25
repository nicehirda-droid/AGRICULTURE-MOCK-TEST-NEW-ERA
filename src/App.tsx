import React, { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// ==========================================
// ⚠️ PASTE YOUR SUPABASE CREDENTIALS HERE
// ==========================================
const SUPABASE_URL = "https://jtzvtnbniarcfdiyoqsy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp0enZ0bmJuaWFyY2ZkaXlvcXN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkwNDM5NzgsImV4cCI6MjEwNDYxOTk3OH0.7c5oVOr3PF5kfFXOolnUYCokI0XdFIUya_75CckmIJc";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface Question {
  id: number;
  test_number: number;
  question_text: string;
  options: string | string[];
  correct_index: number;
  explanation: string;
}

interface SavedProgress {
  answers: Record<number, number>;
  currentQIndex: number;
}

interface SubmittedAnswerRecord {
  testNumber: number;
  score: number;
  totalQuestions: number;
  answers: Record<number, number>;
  questions: Question[];
  submittedAt: string;
}

type ColorSuiteId = 'mango_violet' | 'mint_berry' | 'coral_teal' | 'cyan_magenta';

interface SuitePalette {
  pageBg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  primaryText: string;
  accent: string;
  accentSoftBg: string;
  accentSoftText: string;
  accentSoftBorder: string;
  cardOpenBg: string;
  cardOpenBorder: string;
  cardDoneBg: string;
  cardDoneBorder: string;
  progressTrack: string;
  progressFill: string;
  shadow: string;
}

const STUDENT_FONT_FAMILY =
  "'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const COLOR_SUITES: Record<
  ColorSuiteId,
  { label: string; light: SuitePalette; dark: SuitePalette }
> = {
  mango_violet: {
    label: 'Mango & Electric Violet',
    light: {
      pageBg: 'radial-gradient(circle at top left, #fff7ed 0%, #f5f3ff 52%, #ecfeff 100%)',
      surface: '#ffffff',
      surfaceAlt: '#faf5ff',
      border: '#ddd6fe',
      text: '#1e1b4b',
      textMuted: '#4c1d95',
      primary: 'linear-gradient(135deg, #6d28d9 0%, #ea580c 100%)',
      primaryHover: 'linear-gradient(135deg, #5b21b6 0%, #c2410c 100%)',
      primaryText: '#ffffff',
      accent: '#ea580c',
      accentSoftBg: '#ffedd5',
      accentSoftText: '#9a3412',
      accentSoftBorder: '#fb923c',
      cardOpenBg: 'linear-gradient(180deg, #fff7ed 0%, #ffffff 100%)',
      cardOpenBorder: '#fdba74',
      cardDoneBg: '#f1f5f9',
      cardDoneBorder: '#cbd5e1',
      progressTrack: '#ede9fe',
      progressFill: 'linear-gradient(90deg, #7c3aed, #f97316)',
      shadow: '0 14px 32px -12px rgba(109, 40, 217, 0.18)',
    },
    dark: {
      pageBg: 'radial-gradient(circle at top left, #1e1035 0%, #090d1a 60%, #1c1008 100%)',
      surface: '#131126',
      surfaceAlt: '#1e1a3a',
      border: '#4c1d95',
      text: '#f8fafc',
      textMuted: '#ddd6fe',
      primary: 'linear-gradient(135deg, #a855f7 0%, #fb923c 100%)',
      primaryHover: 'linear-gradient(135deg, #9333ea 0%, #f97316 100%)',
      primaryText: '#09090b',
      accent: '#fb923c',
      accentSoftBg: 'rgba(251, 146, 60, 0.18)',
      accentSoftText: '#fed7aa',
      accentSoftBorder: '#f97316',
      cardOpenBg: 'linear-gradient(180deg, rgba(168, 85, 247, 0.14) 0%, rgba(19, 17, 38, 0.96) 100%)',
      cardOpenBorder: '#7e22ce',
      cardDoneBg: '#1e293b',
      cardDoneBorder: '#475569',
      progressTrack: '#262147',
      progressFill: 'linear-gradient(90deg, #c084fc, #fb923c)',
      shadow: '0 16px 36px -12px rgba(0, 0, 0, 0.65)',
    },
  },
  mint_berry: {
    label: 'Cyber Mint & Berry Punch',
    light: {
      pageBg: 'radial-gradient(circle at top right, #fdf2f8 0%, #ecfdf5 55%, #f0f9ff 100%)',
      surface: '#ffffff',
      surfaceAlt: '#f0fdf4',
      border: '#a7f3d0',
      text: '#064e3b',
      textMuted: '#047857',
      primary: 'linear-gradient(135deg, #059669 0%, #db2777 100%)',
      primaryHover: 'linear-gradient(135deg, #047857 0%, #be185d 100%)',
      primaryText: '#ffffff',
      accent: '#db2777',
      accentSoftBg: '#fce7f3',
      accentSoftText: '#9d174d',
      accentSoftBorder: '#f472b6',
      cardOpenBg: 'linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%)',
      cardOpenBorder: '#6ee7b7',
      cardDoneBg: '#f1f5f9',
      cardDoneBorder: '#cbd5e1',
      progressTrack: '#d1fae5',
      progressFill: 'linear-gradient(90deg, #10b981, #ec4899)',
      shadow: '0 14px 32px -12px rgba(5, 150, 105, 0.18)',
    },
    dark: {
      pageBg: 'radial-gradient(circle at top right, #260c1d 0%, #071916 60%, #0b1320 100%)',
      surface: '#0c1f1c',
      surfaceAlt: '#132f2a',
      border: '#0f766e',
      text: '#f0fdfa',
      textMuted: '#99f6e4',
      primary: 'linear-gradient(135deg, #34d399 0%, #f472b6 100%)',
      primaryHover: 'linear-gradient(135deg, #10b981 0%, #ec4899 100%)',
      primaryText: '#041815',
      accent: '#f472b6',
      accentSoftBg: 'rgba(244, 114, 182, 0.18)',
      accentSoftText: '#fbcfe8',
      accentSoftBorder: '#ec4899',
      cardOpenBg: 'linear-gradient(180deg, rgba(52, 211, 153, 0.14) 0%, rgba(12, 31, 28, 0.96) 100%)',
      cardOpenBorder: '#14b8a6',
      cardDoneBg: '#1e293b',
      cardDoneBorder: '#475569',
      progressTrack: '#132f2a',
      progressFill: 'linear-gradient(90deg, #34d399, #f472b6)',
      shadow: '0 16px 36px -12px rgba(0, 0, 0, 0.65)',
    },
  },
  coral_teal: {
    label: 'Sunset Coral & Teal',
    light: {
      pageBg: 'radial-gradient(circle at top left, #fff1f2 0%, #f0fdfa 55%, #fefce8 100%)',
      surface: '#ffffff',
      surfaceAlt: '#f0fdfa',
      border: '#99f6e4',
      text: '#134e4a',
      textMuted: '#0f766e',
      primary: 'linear-gradient(135deg, #0d9488 0%, #f43f5e 100%)',
      primaryHover: 'linear-gradient(135deg, #0f766e 0%, #e11d48 100%)',
      primaryText: '#ffffff',
      accent: '#e11d48',
      accentSoftBg: '#ffe4e6',
      accentSoftText: '#9f1239',
      accentSoftBorder: '#fb7185',
      cardOpenBg: 'linear-gradient(180deg, #f0fdfa 0%, #ffffff 100%)',
      cardOpenBorder: '#5eead4',
      cardDoneBg: '#f1f5f9',
      cardDoneBorder: '#cbd5e1',
      progressTrack: '#ccfbf1',
      progressFill: 'linear-gradient(90deg, #14b8a6, #f43f5e)',
      shadow: '0 14px 32px -12px rgba(13, 148, 136, 0.18)',
    },
    dark: {
      pageBg: 'radial-gradient(circle at top left, #280b14 0%, #07171a 60%, #171408 100%)',
      surface: '#0b1c20',
      surfaceAlt: '#122b31',
      border: '#0e7490',
      text: '#ecfeff',
      textMuted: '#a5f3fc',
      primary: 'linear-gradient(135deg, #2dd4bf 0%, #fb7185 100%)',
      primaryHover: 'linear-gradient(135deg, #14b8a6 0%, #f43f5e 100%)',
      primaryText: '#041a1d',
      accent: '#fb7185',
      accentSoftBg: 'rgba(251, 113, 133, 0.18)',
      accentSoftText: '#fecdd3',
      accentSoftBorder: '#f43f5e',
      cardOpenBg: 'linear-gradient(180deg, rgba(45, 212, 191, 0.14) 0%, rgba(11, 28, 32, 0.96) 100%)',
      cardOpenBorder: '#06b6d4',
      cardDoneBg: '#1e293b',
      cardDoneBorder: '#475569',
      progressTrack: '#122b31',
      progressFill: 'linear-gradient(90deg, #2dd4bf, #fb7185)',
      shadow: '0 16px 36px -12px rgba(0, 0, 0, 0.65)',
    },
  },
  cyan_magenta: {
    label: 'Neon Cyan & Magenta',
    light: {
      pageBg: 'radial-gradient(circle at top right, #fae8ff 0%, #e0f2fe 55%, #f8fafc 100%)',
      surface: '#ffffff',
      surfaceAlt: '#f5f3ff',
      border: '#bae6fd',
      text: '#0c4a6e',
      textMuted: '#0369a1',
      primary: 'linear-gradient(135deg, #0284c7 0%, #c026d3 100%)',
      primaryHover: 'linear-gradient(135deg, #0369a1 0%, #a21caf 100%)',
      primaryText: '#ffffff',
      accent: '#c026d3',
      accentSoftBg: '#fae8ff',
      accentSoftText: '#86198f',
      accentSoftBorder: '#e879f9',
      cardOpenBg: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
      cardOpenBorder: '#7dd3fc',
      cardDoneBg: '#f1f5f9',
      cardDoneBorder: '#cbd5e1',
      progressTrack: '#e0f2fe',
      progressFill: 'linear-gradient(90deg, #0ea5e9, #d946ef)',
      shadow: '0 14px 32px -12px rgba(2, 132, 199, 0.18)',
    },
    dark: {
      pageBg: 'radial-gradient(circle at top right, #28092c 0%, #061324 60%, #110b24 100%)',
      surface: '#0b1528',
      surfaceAlt: '#13223e',
      border: '#701a75',
      text: '#f8fafc',
      textMuted: '#bae6fd',
      primary: 'linear-gradient(135deg, #38bdf8 0%, #e879f9 100%)',
      primaryHover: 'linear-gradient(135deg, #0ea5e9 0%, #d946ef 100%)',
      primaryText: '#051324',
      accent: '#e879f9',
      accentSoftBg: 'rgba(232, 121, 249, 0.18)',
      accentSoftText: '#f5d0fe',
      accentSoftBorder: '#d946ef',
      cardOpenBg: 'linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(11, 21, 40, 0.96) 100%)',
      cardOpenBorder: '#a21caf',
      cardDoneBg: '#1e293b',
      cardDoneBorder: '#475569',
      progressTrack: '#13223e',
      progressFill: 'linear-gradient(90deg, #38bdf8, #e879f9)',
      shadow: '0 16px 36px -12px rgba(0, 0, 0, 0.65)',
    },
  },
};

const TOTAL_TESTS = 50;
const PROGRESS_PREFIX = 'agri_new_era_progress_v1';
const SUBMITTED_PREFIX = 'agri_new_era_submitted_v1';
const MAX_CAPTURE_STRIKES = 3;
const RESUME_COOLDOWN_MS = 1800;

const MOCK_TEST_SUBJECTS: Record<number, string> = {
  1: 'AGRONOMY',
  2: 'AGRONOMY',
  3: 'AGRONOMY',
  4: 'AGRONOMY',
  5: 'AGRONOMY',
  6: 'AGRONOMY',
  7: 'AGROMETEOROLOGY',
  8: 'AGROMETEOROLOGY',
  9: 'AGROMETEOROLOGY AND DRYLAND AGRICULTURE',
  10: 'AGROMETEOROLOGY AND DRYLAND AGRICULTURE',
  11: 'ORGANIC FARMING AND WEED SCIENCE',
  12: 'ORGANIC FARMING AND WEED SCIENCE',
  13: 'ORGANIC FARMING AND WEED SCIENCE',
  14: 'SOIL SCIENCE',
  15: 'SOIL SCIENCE',
  16: 'SOIL SCIENCE',
  17: 'FARMING SYSTEM AND TILLAGE',
  18: 'FARMING SYSTEM AND TILLAGE',
  19: 'ANIMAL BREEDING AND LIVESTOCK BREEDS',
  20: 'ANIMAL HEALTH AND PHARMACOLOGY',
  21: 'ANIMAL AGE AND CASTRATION',
  22: 'ANIMAL NUTRITION, DAIRY SCIENCE POULTRY AND CAMEL',
  23: 'SEED TECHNOLOGY',
  24: 'BEE KEEPING AND FISHERIES',
  25: 'ROLE OF ICAR, NAARM , AG UNIVER, NEP-2020 ETC BODIES',
  26: 'AG ENGINEERING AND FARM MACHINERY',
  27: 'FORESTRY AND AGROFORESTRY',
  28: 'SEED, PPV&FR, BIODIVERSITY, INSECTICIDES & PQ LAWS',
  29: 'AGRICULTURE ECONOMICS',
  30: 'INTERNATIONAL ORGANIZATIONS CIMMYT, IRRI ETC.',
};

function getMockTestSubject(testNum: number | null): string {
  if (testNum === null) return 'GENERAL AGRICULTURE';
  return MOCK_TEST_SUBJECTS[testNum] || 'GENERAL AGRICULTURE';
}

function getContrastTitleStyle(
  testNum: number | null,
  isDark: boolean,
  palette: SuitePalette
): React.CSSProperties {
  const paletteIndex = ((testNum ?? 1) - 1) % 4;
  const lightSwatches = [
    { bg: '#0f172a', color: '#fef08a', border: '#f97316' },
    { bg: '#1e1b4b', color: '#a5f3fc', border: '#ec4899' },
    { bg: '#064e3b', color: '#fde68a', border: '#10b981' },
    { bg: '#4c0519', color: '#bae6fd', border: '#fb7185' },
  ];
  const darkSwatches = [
    { bg: '#fef08a', color: '#0f172a', border: '#fb923c' },
    { bg: '#bae6fd', color: '#0c4a6e', border: '#e879f9' },
    { bg: '#a7f3d0', color: '#064e3b', border: '#34d399' },
    { bg: '#fecdd3', color: '#4c0519', border: '#fb7185' },
  ];
  const chosen = (isDark ? darkSwatches : lightSwatches)[paletteIndex] || {
    bg: isDark ? '#f8fafc' : '#0f172a',
    color: isDark ? '#0f172a' : '#ffffff',
    border: palette.accent,
  };

  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '5px 11px',
    borderRadius: 10,
    background: chosen.bg,
    color: chosen.color,
    border: `2px solid ${chosen.border}`,
    boxShadow: `0 0 0 1.5px ${palette.surface}, 0 4px 10px -4px rgba(0,0,0,0.35)`,
    fontWeight: 900,
    letterSpacing: '0.01em',
  };
}

function getSubjectBadgeStyle(
  testNum: number | null,
  isDark: boolean,
  palette: SuitePalette
): React.CSSProperties {
  const num = testNum ?? 1;
  const idx = (num - 1) % 6;

  const lightSubjects = [
    { bg: 'linear-gradient(135deg, #312e81 0%, #6d28d9 100%)', color: '#fef08a', border: '#f59e0b' },
    { bg: 'linear-gradient(135deg, #9a3412 0%, #dc2626 100%)', color: '#ffffff', border: '#fde047' },
    { bg: 'linear-gradient(135deg, #065f46 0%, #0d9488 100%)', color: '#ecfdf5', border: '#6ee7b7' },
    { bg: 'linear-gradient(135deg, #831843 0%, #be185d 100%)', color: '#fdf2f8', border: '#f9a8d4' },
    { bg: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 100%)', color: '#f0f9ff', border: '#7dd3fc' },
    { bg: 'linear-gradient(135deg, #713f12 0%, #b45309 100%)', color: '#fefce8', border: '#fde047' },
  ];

  const darkSubjects = [
    { bg: 'linear-gradient(135deg, #fde047 0%, #fb923c 100%)', color: '#1e1b4b', border: '#ffffff' },
    { bg: 'linear-gradient(135deg, #67e8f9 0%, #38bdf8 100%)', color: '#082f49', border: '#f0f9ff' },
    { bg: 'linear-gradient(135deg, #6ee7b7 0%, #34d399 100%)', color: '#022c22', border: '#ecfdf5' },
    { bg: 'linear-gradient(135deg, #f9a8d4 0%, #f472b6 100%)', color: '#500724', border: '#fdf2f8' },
    { bg: 'linear-gradient(135deg, #c4b5fd 0%, #a78bfa 100%)', color: '#1e1b4b', border: '#f5f3ff' },
    { bg: 'linear-gradient(135deg, #fdba74 0%, #f87171 100%)', color: '#450a0a', border: '#fef2f2' },
  ];

  const chosen = (isDark ? darkSubjects : lightSubjects)[idx];

  return {
    position: 'relative',
    overflow: 'hidden',
    margin: '0 0 8px',
    padding: '7px 10px',
    borderRadius: 11,
    fontSize: '0.8rem',
    fontWeight: 900,
    lineHeight: 1.35,
    letterSpacing: '0.02em',
    background: chosen.bg,
    backgroundSize: '200% 200%',
    color: chosen.color,
    border: `2px solid ${chosen.border}`,
    boxShadow: `0 0 0 1px ${palette.surface}, 0 6px 14px -6px rgba(0, 0, 0, 0.42)`,
    animation: `agriSubjectPulse ${4.5 + (num % 3) * 0.8}s ease-in-out infinite`,
    animationDelay: `${-(num % 6) * 0.65}s`,
    willChange: 'transform, background-position',
  };
}

function normalizeIdentifier(raw: string): string {
  return raw.trim().toLowerCase();
}

async function claimRemoteSession(identifier: string, sessionId: string): Promise<boolean> {
  const { error } = await supabase
    .from('agri_new_era_allowed_students')
    .update({
      active_session_id: sessionId,
      session_updated_at: new Date().toISOString(),
    })
    .eq('identifier', identifier);

  return !error;
}

async function touchRemoteSession(identifier: string, sessionId: string): Promise<void> {
  await supabase
    .from('agri_new_era_allowed_students')
    .update({ session_updated_at: new Date().toISOString() })
    .eq('identifier', identifier)
    .eq('active_session_id', sessionId);
}

async function clearRemoteSessionIfOwner(identifier: string, sessionId: string): Promise<void> {
  await supabase
    .from('agri_new_era_allowed_students')
    .update({ active_session_id: null })
    .eq('identifier', identifier)
    .eq('active_session_id', sessionId);
}

async function getRemoteSessionId(identifier: string): Promise<string | null | undefined> {
  const { data, error } = await supabase
    .from('agri_new_era_allowed_students')
    .select('active_session_id')
    .eq('identifier', identifier)
    .maybeSingle();

  if (error || !data || !('active_session_id' in data)) {
    return undefined;
  }
  return (data as { active_session_id?: string | null }).active_session_id ?? null;
}

function getProgressStorageKey(identifier: string, testNum: number): string {
  return `${PROGRESS_PREFIX}:${normalizeIdentifier(identifier)}:test:${testNum}`;
}

function getSubmittedStorageKey(identifier: string, testNum: number): string {
  return `${SUBMITTED_PREFIX}:${normalizeIdentifier(identifier)}:test:${testNum}`;
}

function saveSubmittedAnswers(record: SubmittedAnswerRecord, identifier: string): void {
  try {
    localStorage.setItem(
      getSubmittedStorageKey(identifier, record.testNumber),
      JSON.stringify(record)
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function loadSubmittedAnswers(
  identifier: string,
  testNum: number
): SubmittedAnswerRecord | null {
  try {
    const raw = localStorage.getItem(getSubmittedStorageKey(identifier, testNum));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SubmittedAnswerRecord;
    if (!parsed || !Array.isArray(parsed.questions)) return null;
    return {
      testNumber: parsed.testNumber ?? testNum,
      score: typeof parsed.score === 'number' ? parsed.score : 0,
      totalQuestions:
        typeof parsed.totalQuestions === 'number'
          ? parsed.totalQuestions
          : parsed.questions.length,
      answers:
        parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      questions: parsed.questions,
      submittedAt: parsed.submittedAt || '',
    };
  } catch {
    return null;
  }
}

function loadSavedProgress(identifier: string, testNum: number): SavedProgress {
  try {
    const raw = localStorage.getItem(getProgressStorageKey(identifier, testNum));
    if (!raw) return { answers: {}, currentQIndex: 0 };
    const parsed = JSON.parse(raw);
    return {
      answers: parsed && typeof parsed.answers === 'object' && parsed.answers !== null ? parsed.answers : {},
      currentQIndex: typeof parsed?.currentQIndex === 'number' && parsed.currentQIndex >= 0 ? parsed.currentQIndex : 0,
    };
  } catch {
    return { answers: {}, currentQIndex: 0 };
  }
}

function saveProgressToStorage(
  identifier: string,
  testNum: number,
  answers: Record<number, number>,
  currentQIndex: number
): void {
  try {
    localStorage.setItem(
      getProgressStorageKey(identifier, testNum),
      JSON.stringify({ answers, currentQIndex })
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function clearProgressFromStorage(identifier: string, testNum: number): void {
  try {
    localStorage.removeItem(getProgressStorageKey(identifier, testNum));
  } catch {
    // Ignore storage errors
  }
}

function parseOptions(rawOptions: string | string[]): string[] {
  if (Array.isArray(rawOptions)) return rawOptions;
  try {
    const parsed = JSON.parse(rawOptions);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return String(rawOptions || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [colorSuite, setColorSuite] = useState<ColorSuiteId>('mango_violet');
  const [screen, setScreen] = useState<'LOGIN' | 'DASHBOARD' | 'QUIZ' | 'RESULTS'>('LOGIN');
  const [studentId, setStudentId] = useState<string>('');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [agreedDisclaimer, setAgreedDisclaimer] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>('');
  const [completedTests, setCompletedTests] = useState<number[]>([]);
  const [attemptScoresByTest, setAttemptScoresByTest] = useState<
    Record<number, { score: number; total: number }>
  >({});
  const [questionCountsByTest, setQuestionCountsByTest] = useState<Record<number, number>>({});
  const [countsLoaded, setCountsLoaded] = useState<boolean>(false);
  const [selectedTestNum, setSelectedTestNum] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [answersByQId, setAnswersByQId] = useState<Record<number, number>>({});
  const [isReviewMode, setIsReviewMode] = useState<boolean>(false);
  const [hasCatchupChanges, setHasCatchupChanges] = useState<boolean>(false);
  const [savingCatchup, setSavingCatchup] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  // Anti-capture deterrence state for active mock tests
  const [privacyShield, setPrivacyShield] = useState<boolean>(false);
  const [captureStrikes, setCaptureStrikes] = useState<number>(0);
  const [captureReason, setCaptureReason] = useState<string>('');
  const [resumeReadyAt, setResumeReadyAt] = useState<number>(0);
  const [watermarkStamp, setWatermarkStamp] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const isDark = theme === 'dark';
  const palette = COLOR_SUITES[colorSuite][isDark ? 'dark' : 'light'];
  const sessionRef = useRef<{ id: string | null; sid: string | null }>({ id: null, sid: null });
  const lastStrikeAtRef = useRef<number>(0);
  const submittedRef = useRef<boolean>(false);
  const quizStateRef = useRef<{
    questions: Question[];
    answers: Record<number, number>;
    testNum: number | null;
    studentId: string;
  }>({ questions: [], answers: {}, testNum: null, studentId: '' });

  // Load Google Fonts + floating watermark & subject badge animations once
  useEffect(() => {
    const fontHref =
      'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
    if (!document.querySelector(`link[href="${fontHref}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = fontHref;
      document.head.appendChild(link);
    }

    const styleId = 'agri-float-watermark-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes agriWatermarkFloat {
          0%   { transform: translate3d(-5%, -4%, 0) rotate(-15deg); }
          50%  { transform: translate3d(5%, 4%, 0) rotate(-15deg); }
          100% { transform: translate3d(-5%, -4%, 0) rotate(-15deg); }
        }
        @keyframes agriSubjectPulse {
          0%, 100% { background-position: 0% 50%; transform: translateY(0px); }
          50%      { background-position: 100% 50%; transform: translateY(-1.5px); }
        }
        @keyframes agriSubjectSheen {
          0%   { transform: translateX(-140%) skewX(-20deg); }
          45%, 100% { transform: translateX(260%) skewX(-20deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .agri-subject-badge,
          .agri-subject-badge::after {
            animation: none !important;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    sessionRef.current = { id: normalizeIdentifier(studentId) || null, sid: activeSessionId };
  }, [studentId, activeSessionId]);

  useEffect(() => {
    quizStateRef.current = {
      questions,
      answers: answersByQId,
      testNum: selectedTestNum,
      studentId,
    };
  }, [questions, answersByQId, selectedTestNum, studentId]);

  const forceLogoutSession = (message: string) => {
    setActiveSessionId(null);
    setSelectedTestNum(null);
    setQuestions([]);
    setCurrentQIndex(0);
    setAnswersByQId({});
    setIsReviewMode(false);
    setHasCatchupChanges(false);
    setPrivacyShield(false);
    setScreen('LOGIN');
    setLoginError(message);
  };

  useEffect(() => {
    const handlePageHide = () => {
      const { id, sid } = sessionRef.current;
      if (id && sid) {
        void clearRemoteSessionIfOwner(id, sid);
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      const { id, sid } = sessionRef.current;
      if (id && sid) {
        void clearRemoteSessionIfOwner(id, sid);
      }
    };
  }, []);

  useEffect(() => {
    const normalizedId = normalizeIdentifier(studentId);
    if (!normalizedId || !activeSessionId || screen === 'LOGIN') return;

    let cancelled = false;

    const checkSessionConflict = async () => {
      const remoteSessionId = await getRemoteSessionId(normalizedId);
      if (cancelled) return;

      if (remoteSessionId !== undefined && remoteSessionId !== activeSessionId) {
        forceLogoutSession(
          'This ID logged in from another session. You have been logged out automatically.'
        );
        return;
      }

      if (remoteSessionId === activeSessionId) {
        await touchRemoteSession(normalizedId, activeSessionId);
      }
    };

    const interval = window.setInterval(() => {
      void checkSessionConflict();
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [studentId, activeSessionId, screen]);

  const calculateScoreFromAnswers = (
    questionList: Question[],
    answerMap: Record<number, number>
  ): number => {
    return questionList.reduce((acc, q) => {
      return answerMap[q.id] === q.correct_index ? acc + 1 : acc;
    }, 0);
  };

  const commitAttemptOnce = async (
    questionList: Question[],
    answerMap: Record<number, number>,
    testNum: number | null,
    rawStudentId: string
  ) => {
    if (submittedRef.current || isReviewMode) return;
    submittedRef.current = true;

    const finalScore = calculateScoreFromAnswers(questionList, answerMap);
    setScore(finalScore);

    if (testNum !== null && rawStudentId.trim()) {
      const normalizedId = normalizeIdentifier(rawStudentId);
      await supabase.from('agri_new_era_attempts').insert({
        student_identifier: normalizedId,
        test_number: testNum,
        score: finalScore,
        total_questions: questionList.length,
      });
      saveSubmittedAnswers(
        {
          testNumber: testNum,
          score: finalScore,
          totalQuestions: questionList.length,
          answers: answerMap,
          questions: questionList,
          submittedAt: new Date().toISOString(),
        },
        normalizedId
      );
      clearProgressFromStorage(normalizedId, testNum);
      setHasCatchupChanges(false);
      setCompletedTests((prev) => (prev.includes(testNum) ? prev : [...prev, testNum]));
      setAttemptScoresByTest((prev) => ({
        ...prev,
        [testNum]: { score: finalScore, total: questionList.length },
      }));
    }
    setPrivacyShield(false);
    setScreen('RESULTS');
  };

  const saveCatchupAttempt = async (): Promise<boolean> => {
    if (!isReviewMode || selectedTestNum === null || !studentId.trim()) return true;
    const normalizedId = normalizeIdentifier(studentId);
    const updatedScore = calculateScoreFromAnswers(questions, answersByQId);

    setSavingCatchup(true);
    try {
      const { data: existingRows, error: selectError } = await supabase
        .from('agri_new_era_attempts')
        .select('id')
        .eq('student_identifier', normalizedId)
        .eq('test_number', selectedTestNum)
        .order('id', { ascending: false })
        .limit(1);

      if (!selectError && existingRows && existingRows.length > 0) {
        const latestId = (existingRows[0] as { id: number }).id;
        await supabase
          .from('agri_new_era_attempts')
          .update({
            score: updatedScore,
            total_questions: questions.length,
          })
          .eq('id', latestId);
      } else {
        await supabase.from('agri_new_era_attempts').insert({
          student_identifier: normalizedId,
          test_number: selectedTestNum,
          score: updatedScore,
          total_questions: questions.length,
        });
      }

      saveSubmittedAnswers(
        {
          testNumber: selectedTestNum,
          score: updatedScore,
          totalQuestions: questions.length,
          answers: answersByQId,
          questions,
          submittedAt: new Date().toISOString(),
        },
        normalizedId
      );

      setScore(updatedScore);
      setHasCatchupChanges(false);
      setAttemptScoresByTest((prev) => ({
        ...prev,
        [selectedTestNum]: { score: updatedScore, total: questions.length },
      }));
      return true;
    } catch {
      return false;
    } finally {
      setSavingCatchup(false);
    }
  };

  useEffect(() => {
    if (screen !== 'QUIZ' || !activeSessionId || isReviewMode) {
      setPrivacyShield(false);
      return;
    }

    const armShield = (reason: string, countStrike: boolean) => {
      setPrivacyShield(true);
      setCaptureReason(reason);
      setResumeReadyAt(Date.now() + RESUME_COOLDOWN_MS);

      if (countStrike) {
        const now = Date.now();
        if (now - lastStrikeAtRef.current > 1200) {
          lastStrikeAtRef.current = now;
          setCaptureStrikes((prev) => {
            const next = prev + 1;
            if (next >= MAX_CAPTURE_STRIKES) {
              const snap = quizStateRef.current;
              void commitAttemptOnce(snap.questions, snap.answers, snap.testNum, snap.studentId);
            }
            return next;
          });
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        armShield('Tab or app switched — exam view shielded.', true);
      } else if (!document.hasFocus()) {
        setPrivacyShield(true);
        setCaptureReason('Return focus to the exam window before resuming.');
        setResumeReadyAt(Date.now() + RESUME_COOLDOWN_MS);
      }
    };

    const onWindowBlur = () => {
      armShield('Window lost focus — possible capture or overlay.', true);
    };

    const onWindowFocus = () => {
      setResumeReadyAt(Date.now() + RESUME_COOLDOWN_MS);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const keyUpper = e.key.toUpperCase();
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
      const isMacCapture = e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key);
      const isWinSnip = e.metaKey && e.shiftKey && keyUpper === 'S';
      const isDevTools =
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(keyUpper)) || e.key === 'F12';

      if (isPrintScreen || isMacCapture || isWinSnip || isDevTools) {
        e.preventDefault();
        armShield('Screen capture / inspection shortcut detected.', true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
        try {
          void navigator.clipboard?.writeText?.('');
        } catch {
          // Clipboard write may be blocked by browser policy
        }
        armShield('Screenshot key released — clipboard cleared if allowed.', false);
      }
    };

    const focusWatchdog = window.setInterval(() => {
      if (document.hidden || !document.hasFocus()) {
        setPrivacyShield(true);
        setResumeReadyAt(Date.now() + RESUME_COOLDOWN_MS);
      }
    }, 600);

    const stampTimer = window.setInterval(() => {
      setWatermarkStamp(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 15000);

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.clearInterval(focusWatchdog);
      window.clearInterval(stampTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [screen, activeSessionId, isReviewMode]);

  const handleResumeQuestion = () => {
    if (document.hidden || !document.hasFocus()) {
      setPrivacyShield(true);
      setCaptureReason('Return focus to the exam window before resuming.');
      return;
    }
    if (Date.now() < resumeReadyAt) {
      setCaptureReason('Stabilizing exam shield — wait 2 seconds before resuming.');
      return;
    }
    setPrivacyShield(false);
  };

  const releaseCurrentSession = () => {
    const { id, sid } = sessionRef.current;
    if (id && sid) {
      void clearRemoteSessionIfOwner(id, sid);
    }
    setActiveSessionId(null);
  };

  const fetchQuestionCounts = async () => {
    const testNumbers = Array.from({ length: TOTAL_TESTS }, (_, i) => i + 1);
    const counts: Record<number, number> = {};

    await Promise.all(
      testNumbers.map(async (testNum) => {
        const { count, error } = await supabase
          .from('agri_new_era_questions')
          .select('*', { count: 'exact', head: true })
          .eq('test_number', testNum);

        if (!error && typeof count === 'number') {
          counts[testNum] = count;
        }
      })
    );

    setQuestionCountsByTest(counts);
    setCountsLoaded(true);
  };

  const fetchCompletedTests = async (identifier: string) => {
    const { data: attempts } = await supabase
      .from('agri_new_era_attempts')
      .select('test_number, score, total_questions')
      .eq('student_identifier', identifier);

    if (attempts) {
      const typedAttempts = attempts as Array<{
        test_number: number;
        score?: number;
        total_questions?: number;
      }>;
      setCompletedTests(typedAttempts.map((a) => a.test_number));
      const scoreMap: Record<number, { score: number; total: number }> = {};
      for (const a of typedAttempts) {
        scoreMap[a.test_number] = {
          score: typeof a.score === 'number' ? a.score : 0,
          total: typeof a.total_questions === 'number' ? a.total_questions : 0,
        };
      }
      setAttemptScoresByTest(scoreMap);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) return;
    if (!agreedDisclaimer) {
      setLoginError('Please tick the disclaimer box to proceed.');
      return;
    }
    setLoading(true);
    setLoginError('');

    try {
      const normalizedId = normalizeIdentifier(studentId);
      const { data: allowed, error: allowedError } = await supabase
        .from('agri_new_era_allowed_students')
        .select('*')
        .eq('identifier', normalizedId)
        .maybeSingle();

      if (allowedError || !allowed) {
        setLoginError('Mobile Number / Email ID not authorized.');
        setLoading(false);
        return;
      }

      const newSessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await claimRemoteSession(normalizedId, newSessionId);

      setStudentId(normalizedId);
      setActiveSessionId(newSessionId);
      setCaptureStrikes(0);
      setPrivacyShield(false);

      await Promise.all([fetchCompletedTests(normalizedId), fetchQuestionCounts()]);
      setScreen('DASHBOARD');
    } catch {
      setLoginError('Something went wrong. Please check your internet.');
    }
    setLoading(false);
  };

  const startTest = async (testNum: number) => {
    if (completedTests.includes(testNum)) return;
    setLoading(true);
    setSelectedTestNum(testNum);
    setIsReviewMode(false);
    setHasCatchupChanges(false);

    const { data: fetchedQuestions, error } = await supabase
      .from('agri_new_era_questions')
      .select('*')
      .eq('test_number', testNum)
      .order('id', { ascending: true });

    if (error || !fetchedQuestions || fetchedQuestions.length === 0) {
      alert('No questions found for this test yet.');
      setLoading(false);
      return;
    }

    const typedQuestions = fetchedQuestions as Question[];
    setQuestionCountsByTest((prev) => ({ ...prev, [testNum]: typedQuestions.length }));

    const saved = loadSavedProgress(studentId, testNum);
    const validAnswers: Record<number, number> = {};
    for (const q of typedQuestions) {
      if (typeof saved.answers[q.id] === 'number') {
        validAnswers[q.id] = saved.answers[q.id];
      }
    }
    const safeIndex = Math.min(Math.max(saved.currentQIndex, 0), typedQuestions.length - 1);

    submittedRef.current = false;
    setQuestions(typedQuestions);
    setAnswersByQId(validAnswers);
    setCurrentQIndex(safeIndex);
    saveProgressToStorage(studentId, testNum, validAnswers, safeIndex);
    setScore(0);
    setCaptureStrikes(0);
    setPrivacyShield(false);
    setScreen('QUIZ');
    setLoading(false);
  };

  const enterSubmittedAnswersView = async (testNum: number) => {
    const normalizedId = normalizeIdentifier(studentId);
    const localSnapshot = loadSubmittedAnswers(normalizedId, testNum);
    setSelectedTestNum(testNum);
    setIsReviewMode(true);
    setHasCatchupChanges(false);
    setCaptureStrikes(0);
    setPrivacyShield(false);

    if (localSnapshot && localSnapshot.questions.length > 0) {
      const recalculated = calculateScoreFromAnswers(
        localSnapshot.questions,
        localSnapshot.answers
      );
      setQuestions(localSnapshot.questions);
      setAnswersByQId(localSnapshot.answers);
      setScore(recalculated);
      setCurrentQIndex(0);
      setScreen('QUIZ');
      return;
    }

    setLoading(true);
    const { data: fetchedQuestions, error } = await supabase
      .from('agri_new_era_questions')
      .select('*')
      .eq('test_number', testNum)
      .order('id', { ascending: true });

    if (error || !fetchedQuestions || fetchedQuestions.length === 0) {
      alert('No saved questions found for this submitted test.');
      setLoading(false);
      return;
    }

    const typedQuestions = fetchedQuestions as Question[];
    const dbSummary = attemptScoresByTest[testNum];
    setQuestions(typedQuestions);
    setAnswersByQId({});
    setScore(dbSummary ? dbSummary.score : 0);
    setCurrentQIndex(0);
    setScreen('QUIZ');
    setLoading(false);
  };

  const handleOptionClick = (optionIndex: number) => {
    if (!currentQuestion || selectedTestNum === null || isAnswered) return;

    const updatedAnswers = {
      ...answersByQId,
      [currentQuestion.id]: optionIndex,
    };
    setAnswersByQId(updatedAnswers);

    if (isReviewMode) {
      const normalizedId = normalizeIdentifier(studentId);
      const updatedScore = calculateScoreFromAnswers(questions, updatedAnswers);
      setScore(updatedScore);
      setHasCatchupChanges(true);
      saveSubmittedAnswers(
        {
          testNumber: selectedTestNum,
          score: updatedScore,
          totalQuestions: questions.length,
          answers: updatedAnswers,
          questions,
          submittedAt: new Date().toISOString(),
        },
        normalizedId
      );
    } else {
      saveProgressToStorage(studentId, selectedTestNum, updatedAnswers, currentQIndex);
    }
  };

  const finishTest = async () => {
    await commitAttemptOnce(questions, answersByQId, selectedTestNum, studentId);
  };

  const goToQuestion = (nextIdx: number) => {
    const clampedIdx = Math.min(Math.max(nextIdx, 0), questions.length - 1);
    setCurrentQIndex(clampedIdx);
    if (!isReviewMode && selectedTestNum !== null) {
      saveProgressToStorage(studentId, selectedTestNum, answersByQId, clampedIdx);
    }
  };

  const handleJumpToNextUnattempted = () => {
    if (questions.length === 0) return;
    for (let offset = 1; offset <= questions.length; offset++) {
      const idx = (currentQIndex + offset) % questions.length;
      if (typeof answersByQId[questions[idx].id] !== 'number') {
        goToQuestion(idx);
        return;
      }
    }
  };

  const handleBackQuestion = () => {
    if (currentQIndex > 0) {
      goToQuestion(currentQIndex - 1);
    }
  };

  const handleNextOrSubmit = async () => {
    if (currentQIndex < questions.length - 1) {
      goToQuestion(currentQIndex + 1);
    } else if (isReviewMode) {
      if (hasCatchupChanges) {
        await saveCatchupAttempt();
      }
      await handleReturnToDashboard();
    } else {
      setLoading(true);
      await finishTest();
      setLoading(false);
    }
  };

  const handleReturnToDashboard = async () => {
    if (isReviewMode && hasCatchupChanges) {
      await saveCatchupAttempt();
    }
    setIsReviewMode(false);
    setHasCatchupChanges(false);
    setPrivacyShield(false);
    const normalizedId = normalizeIdentifier(studentId);
    if (normalizedId) {
      await Promise.all([fetchCompletedTests(normalizedId), fetchQuestionCounts()]);
    }
    setScreen('DASHBOARD');
  };

  const currentQuestion = questions[currentQIndex];
  const currentOptions = currentQuestion ? parseOptions(currentQuestion.options) : [];
  const selectedOption = currentQuestion ? (answersByQId[currentQuestion.id] ?? null) : null;
  const isAnswered = selectedOption !== null;
  const attemptedCount = questions.reduce(
    (sum, q) => sum + (typeof answersByQId[q.id] === 'number' ? 1 : 0),
    0
  );
  const unattemptedCount = Math.max(questions.length - attemptedCount, 0);
  const accuracyPct =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const totalAvailableMcqs = Object.values(questionCountsByTest).reduce(
    (sum, count) => sum + (typeof count === 'number' ? count : 0),
    0
  );
  const watermarkLabel = `${studentId || 'STUDENT'} • T${selectedTestNum ?? ''} • ${watermarkStamp}`;

  return (
    <div
      className="portal-shell"
      data-theme={theme}
      style={{
        fontFamily: STUDENT_FONT_FAMILY,
        fontSize: '16px',
        color: palette.text,
        background: palette.pageBg,
        minHeight: '100vh',
        padding: '14px 12px 36px',
      }}
    >
      <div
        className="theme-bar"
        style={{
          maxWidth: 820,
          margin: '0 auto 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div
          role="group"
          aria-label="Color theme swatches"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 9px',
            borderRadius: 999,
            background: palette.surface,
            border: `1.5px solid ${palette.border}`,
          }}
        >
          {(Object.keys(COLOR_SUITES) as ColorSuiteId[]).map((suiteKey) => {
            const active = colorSuite === suiteKey;
            const suiteLabel = COLOR_SUITES[suiteKey].label;
            const suitePrimary = COLOR_SUITES[suiteKey][isDark ? 'dark' : 'light'].primary;
            return (
              <button
                key={suiteKey}
                type="button"
                title={suiteLabel}
                aria-label={suiteLabel}
                aria-pressed={active}
                onClick={() => setColorSuite(suiteKey)}
                style={{
                  width: 24,
                  height: 24,
                  padding: 0,
                  borderRadius: '50%',
                  border: active
                    ? `2.5px solid ${palette.text}`
                    : `1.5px solid ${palette.border}`,
                  background: suitePrimary,
                  cursor: 'pointer',
                  flexShrink: 0,
                  boxShadow: active
                    ? `0 0 0 2px ${palette.surface}, 0 0 0 4px ${palette.accent}`
                    : 'none',
                  transform: active ? 'scale(1.06)' : 'scale(1)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
              />
            );
          })}
        </div>

        <button
          type="button"
          className="theme-toggle-btn"
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          style={{
            fontFamily: STUDENT_FONT_FAMILY,
            fontSize: '0.82rem',
            fontWeight: 800,
            padding: '7px 12px',
            borderRadius: 999,
            border: `1.5px solid ${palette.border}`,
            background: palette.surface,
            color: palette.text,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {isDark ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      {loading && screen !== 'LOGIN' && (
        <div
          className="portal-card"
          style={{
            maxWidth: 560,
            margin: '0 auto',
            textAlign: 'center',
            background: palette.surface,
            border: `2px solid ${palette.border}`,
            borderRadius: 22,
            padding: 28,
            color: palette.text,
            boxShadow: palette.shadow,
          }}
        >
          <span
            className="badge-bilingual"
            style={{
              background: palette.accentSoftBg,
              color: palette.accentSoftText,
              border: `1.5px solid ${palette.accentSoftBorder}`,
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.06em',
              padding: '5px 12px',
              borderRadius: 999,
            }}
          >
            PLEASE WAIT
          </span>
          <h2 style={{ margin: '14px 0 0', fontSize: '1.35rem', fontWeight: 800 }}>
            Loading exam questions...
          </h2>
        </div>
      )}

      {!loading && screen === 'LOGIN' && (
        <div
          className="portal-card"
          style={{
            maxWidth: 540,
            margin: '0 auto',
            background: palette.surface,
            border: `2px solid ${palette.border}`,
            borderRadius: 24,
            padding: '28px 26px',
            color: palette.text,
            boxShadow: palette.shadow,
          }}
        >
          <h1
            className="portal-title"
            style={{
              color: palette.text,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              margin: '0 0 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 2,
            }}
          >
            <span style={{ fontSize: '1.75rem', lineHeight: 1.05 }}>AGRICULTURE</span>
            <span
              style={{
                fontSize: '1.05rem',
                lineHeight: 1.25,
                letterSpacing: '0.06em',
                color: palette.accent,
              }}
            >
              MOCK TEST NEW ERA
            </span>
            <span
              style={{
                alignSelf: 'center',
                marginTop: 6,
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: '0.92rem',
                lineHeight: 1.25,
                fontWeight: 800,
                letterSpacing: '0.02em',
                background: isDark ? '#f8fafc' : '#0f172a',
                color: isDark ? '#0f172a' : '#ffffff',
                border: `1.5px solid ${palette.accent}`,
              }}
            >
              कृषि विज्ञान
            </span>
          </h1>
          <div
            className="portal-badges"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 14,
            }}
          >
            <span
              className="badge-bilingual"
              style={{
                background: palette.accentSoftBg,
                color: palette.accentSoftText,
                border: `1.5px solid ${palette.accentSoftBorder}`,
                fontSize: '0.8rem',
                fontWeight: 800,
                padding: '5px 11px',
                borderRadius: 999,
              }}
            >
              हिन्दी / ENGLISH
            </span>
            <span
              className="badge-tagline"
              style={{
                background: palette.surfaceAlt,
                color: palette.accent,
                border: `1.5px solid ${palette.border}`,
                fontSize: '0.8rem',
                fontWeight: 800,
                padding: '5px 11px',
                borderRadius: 999,
              }}
            >
              CHOICE OF BRIGHT MINDS
            </span>
          </div>
          <p
            className="portal-subtitle"
            style={{
              color: palette.textMuted,
              fontSize: '1rem',
              lineHeight: 1.55,
              fontWeight: 600,
              margin: '0 0 18px',
              textAlign: 'center',
            }}
          >
            Enter registered Mobile Number or Email to proceed.
          </p>

          <form onSubmit={handleLogin}>
            <input
              type="text"
              className="portal-input"
              placeholder="Mobile No. / Email ID"
              value={studentId}
              style={{
                fontFamily: STUDENT_FONT_FAMILY,
                fontSize: '1rem',
                fontWeight: 700,
                background: palette.surfaceAlt,
                color: palette.text,
                borderColor: palette.border,
              }}
              onChange={(e) => {
                setStudentId(e.target.value);
                if (loginError) setLoginError('');
              }}
            />

            <label
              className="disclaimer-box"
              style={{
                fontSize: '10px',
                lineHeight: 1.4,
                padding: '9px 11px',
                background: palette.surfaceAlt,
                borderColor: palette.border,
                color: palette.textMuted,
              }}
            >
              <input
                type="checkbox"
                checked={agreedDisclaimer}
                onChange={(e) => {
                  setAgreedDisclaimer(e.target.checked);
                  if (e.target.checked) setLoginError('');
                }}
              />
              <span>
                <strong>Disclaimer:</strong> While every effort has been made to ensure
                accuracy, the creators are not responsible for typographical or technical
                errors resulting in wrong answers. Kindly send us your queries or
                corrections. By ticking this box, you agree to proceed.
              </span>
            </label>

            {loginError && (
              <div
                style={{
                  marginTop: 12,
                  padding: '11px 14px',
                  borderRadius: 12,
                  background: isDark ? 'rgba(239, 68, 68, 0.2)' : '#fef2f2',
                  color: isDark ? '#fca5a5' : '#b91c1c',
                  fontSize: '0.94rem',
                  fontWeight: 800,
                }}
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary-portal"
              disabled={!studentId.trim() || !agreedDisclaimer || loading}
              style={{
                fontFamily: STUDENT_FONT_FAMILY,
                fontSize: '1.02rem',
                fontWeight: 800,
                background: palette.primary,
                color: palette.primaryText,
              }}
            >
              {loading ? 'Verifying...' : 'Enter Dashboard'}
            </button>
          </form>
        </div>
      )}

      {!loading && screen === 'DASHBOARD' && (
        <div
          className="portal-card"
          style={{
            maxWidth: 820,
            margin: '0 auto',
            background: palette.surface,
            border: `2px solid ${palette.border}`,
            borderRadius: 24,
            padding: '26px 24px',
            color: palette.text,
            boxShadow: palette.shadow,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 14,
              marginBottom: 20,
              paddingBottom: 16,
              borderBottom: `2px solid ${palette.border}`,
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                Welcome, {studentId}
              </h2>
              <p
                style={{
                  margin: '5px 0 0',
                  color: palette.textMuted,
                  fontSize: '0.98rem',
                  lineHeight: 1.5,
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                Select any Mock Test series to begin or open submitted answers.{' '}
                {countsLoaded && (
                  <strong style={{ color: palette.text, fontWeight: 800 }}>
                    Total MCQs: {totalAvailableMcqs}
                  </strong>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                releaseCurrentSession();
                setScreen('LOGIN');
              }}
              style={{
                fontFamily: STUDENT_FONT_FAMILY,
                padding: '10px 16px',
                borderRadius: 12,
                border: `1.5px solid ${palette.border}`,
                background: palette.surfaceAlt,
                color: palette.text,
                fontSize: '0.9rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Logout / Switch ID
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(178px, 1fr))',
              gap: 15,
            }}
          >
            {Array.from({ length: TOTAL_TESTS }, (_, i) => i + 1).map((testNum) => {
              const isDone = completedTests.includes(testNum);
              const savedForTest = !isDone ? loadSavedProgress(studentId, testNum) : null;
              const savedCount = savedForTest ? Object.keys(savedForTest.answers).length : 0;
              const subjectName = getMockTestSubject(testNum);
              const actualMcqCount = questionCountsByTest[testNum] ?? 0;
              const dbScore = attemptScoresByTest[testNum];
              const titleBadgeStyle = getContrastTitleStyle(testNum, isDark, palette);
              const subjectBadgeStyle = getSubjectBadgeStyle(testNum, isDark, palette);

              return (
                <div
                  key={testNum}
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    border: isDone
                      ? `1.5px solid ${palette.cardDoneBorder}`
                      : `2px solid ${palette.cardOpenBorder}`,
                    background: isDone ? palette.cardDoneBg : palette.cardOpenBg,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <span
                      className={isDone ? 'badge-tagline' : 'badge-bilingual'}
                      style={
                        isDone
                          ? {
                              background: palette.surfaceAlt,
                              color: palette.textMuted,
                              border: `1px solid ${palette.border}`,
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              padding: '4px 9px',
                              borderRadius: 999,
                            }
                          : {
                              background: palette.accentSoftBg,
                              color: palette.accentSoftText,
                              border: `1.5px solid ${palette.accentSoftBorder}`,
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              padding: '4px 9px',
                              borderRadius: 999,
                            }
                      }
                    >
                      TEST {testNum}
                    </span>
                    <h3
                      style={{
                        margin: '10px 0 8px',
                        fontSize: '1.05rem',
                        lineHeight: 1.25,
                        fontVariantNumeric: 'tabular-nums',
                        ...titleBadgeStyle,
                      }}
                    >
                      Mock Test {testNum}
                    </h3>
                    <div className="agri-subject-badge" style={subjectBadgeStyle}>
                      <span style={{ position: 'relative', zIndex: 1 }}>{subjectName}</span>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: palette.textMuted,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {isDone
                        ? dbScore && dbScore.total > 0
                          ? `Submitted • ${dbScore.score}/${dbScore.total}`
                          : `Submitted • ${actualMcqCount} MCQs`
                        : !countsLoaded
                        ? 'Counting MCQs • Bilingual'
                        : savedCount > 0
                        ? `Saved: ${savedCount} / ${actualMcqCount} MCQs`
                        : `${actualMcqCount} MCQs • Bilingual`}
                    </p>
                  </div>

                  {isDone ? (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void enterSubmittedAnswersView(testNum)}
                      style={{
                        fontFamily: STUDENT_FONT_FAMILY,
                        marginTop: 0,
                        padding: '10px 12px',
                        fontSize: '0.92rem',
                        fontWeight: 800,
                        borderRadius: 12,
                        border: `1.5px solid ${palette.accentSoftBorder}`,
                        background: palette.accentSoftBg,
                        color: palette.accentSoftText,
                        cursor: 'pointer',
                      }}
                    >
                      View Marked Answer
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => startTest(testNum)}
                      className="btn-primary-portal"
                      style={{
                        fontFamily: STUDENT_FONT_FAMILY,
                        marginTop: 0,
                        padding: '10px 12px',
                        fontSize: '0.94rem',
                        fontWeight: 800,
                        borderRadius: 12,
                        background: palette.primary,
                        color: palette.primaryText,
                      }}
                    >
                      {savedCount > 0 ? 'Resume Test' : 'Start Test'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && screen === 'QUIZ' && currentQuestion && (
        <div
          className="portal-card"
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          style={{
            position: 'relative',
            isolation: 'isolate',
            overflow: 'hidden',
            maxWidth: 720,
            margin: '0 auto',
            background: palette.surface,
            border: `2px solid ${palette.border}`,
            borderRadius: 24,
            padding: '26px 24px',
            color: palette.text,
            boxShadow: palette.shadow,
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        >
          {/* Multi-row drifting 11px user ID watermark behind quiz content */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              overflow: 'hidden',
              zIndex: 1,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '-30%',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(180px, 1fr))',
                gap: '24px 20px',
                alignContent: 'space-evenly',
                justifyItems: 'center',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.07em',
                color: palette.text,
                opacity: isDark ? 0.28 : 0.22,
                animation: 'agriWatermarkFloat 16s ease-in-out infinite',
                willChange: 'transform',
              }}
            >
              {Array.from({ length: 24 }, (_, idx) => (
                <span key={idx} style={{ whiteSpace: 'nowrap' }}>
                  {watermarkLabel}
                </span>
              ))}
            </div>
          </div>

          {privacyShield && !isReviewMode && (
            <div
              role="alertdialog"
              aria-live="assertive"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 20,
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
                background: 'rgba(9, 13, 26, 0.92)',
                color: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                padding: 24,
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  background: 'rgba(239, 68, 68, 0.25)',
                  border: '1px solid #f87171',
                  color: '#fecaca',
                }}
              >
                EXAM SHIELD ACTIVE • WARNINGS: {captureStrikes} / {MAX_CAPTURE_STRIKES}
              </span>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>
                Screen Capture Deterrence Triggered
              </h3>
              <p style={{ margin: 0, maxWidth: 420, fontSize: '0.95rem', opacity: 0.9 }}>
                {captureReason || 'Return to the exam window to resume answering.'}
              </p>
              <button
                type="button"
                onClick={handleResumeQuestion}
                style={{
                  fontFamily: STUDENT_FONT_FAMILY,
                  marginTop: 6,
                  padding: '11px 20px',
                  borderRadius: 12,
                  border: 'none',
                  background: palette.primary,
                  color: palette.primaryText,
                  fontSize: '0.95rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Resume Question
              </button>
            </div>
          )}

          <div style={{ position: 'relative', zIndex: 2 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 14,
                fontSize: '0.92rem',
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span
                style={{
                  fontSize: '0.9rem',
                  ...getContrastTitleStyle(selectedTestNum, isDark, palette),
                }}
              >
                Mock Test {selectedTestNum} — {getMockTestSubject(selectedTestNum)}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {isReviewMode && unattemptedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleJumpToNextUnattempted}
                    style={{
                      fontFamily: STUDENT_FONT_FAMILY,
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: `1.5px solid ${palette.accentSoftBorder}`,
                      background: palette.accentSoftBg,
                      color: palette.accentSoftText,
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Next Unattempted ({unattemptedCount})
                  </button>
                )}
                {isReviewMode && hasCatchupChanges && (
                  <button
                    type="button"
                    disabled={savingCatchup}
                    onClick={() => void saveCatchupAttempt()}
                    style={{
                      fontFamily: STUDENT_FONT_FAMILY,
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: 'none',
                      background: palette.primary,
                      color: palette.primaryText,
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      cursor: savingCatchup ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {savingCatchup ? 'Saving...' : 'Save New Answers'}
                  </button>
                )}
                {isReviewMode && (
                  <button
                    type="button"
                    onClick={() => void handleReturnToDashboard()}
                    style={{
                      fontFamily: STUDENT_FONT_FAMILY,
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: `1.5px solid ${palette.border}`,
                      background: palette.surfaceAlt,
                      color: palette.text,
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Dashboard
                  </button>
                )}
                <span style={{ color: palette.accent }}>
                  {isReviewMode ? 'REVIEW & CATCH-UP • ' : ''}ID: {studentId || 'STUDENT'} • Q{' '}
                  {currentQIndex + 1}/{questions.length}
                </span>
              </div>
            </div>

            <div
              style={{
                height: 10,
                background: palette.progressTrack,
                borderRadius: 999,
                overflow: 'hidden',
                marginBottom: 22,
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${((currentQIndex + 1) / questions.length) * 100}%`,
                  background: palette.progressFill,
                  transition: 'width 0.25s ease',
                }}
              />
            </div>

            <h2
              style={{
                margin: '0 0 20px',
                fontSize: '1.2rem',
                lineHeight: 1.65,
                fontWeight: 800,
                color: palette.text,
              }}
            >
              {currentQuestion.question_text}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {currentOptions.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correct_index;

                let bg = palette.surfaceAlt;
                let border = palette.border;
                let color = palette.text;

                if (isAnswered) {
                  if (isCorrect) {
                    bg = isDark ? 'rgba(34, 197, 94, 0.22)' : '#bbf7d0';
                    border = '#16a34a';
                    color = isDark ? '#bbf7d0' : '#052e16';
                  } else if (isSelected) {
                    bg = isDark ? 'rgba(239, 68, 68, 0.22)' : '#fecaca';
                    border = '#dc2626';
                    color = isDark ? '#fecaca' : '#450a0a';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleOptionClick(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '14px 16px',
                      borderRadius: 14,
                      border: `2px solid ${border}`,
                      background: bg,
                      color,
                      fontSize: '1.02rem',
                      lineHeight: 1.55,
                      fontWeight: 700,
                      fontFamily: STUDENT_FONT_FAMILY,
                      cursor: isAnswered ? 'default' : 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span>
                      <strong style={{ marginRight: 10, fontWeight: 800 }}>
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {option}
                    </span>
                    {isAnswered && isSelected && (
                      <span
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: 999,
                          background: palette.surface,
                          color: isCorrect ? '#15803d' : '#b91c1c',
                          border: `1px solid ${isCorrect ? '#16a34a' : '#dc2626'}`,
                          flexShrink: 0,
                        }}
                      >
                        {isCorrect ? 'Your Answer ✓' : 'Your Answer'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {isReviewMode && !isAnswered && (
              <div
                style={{
                  marginTop: 16,
                  padding: '12px 16px',
                  borderRadius: 12,
                  background: palette.accentSoftBg,
                  border: `1.5px solid ${palette.accentSoftBorder}`,
                  fontSize: '0.94rem',
                  fontWeight: 700,
                  color: palette.accentSoftText,
                }}
              >
                Unattempted MCQ — select an option above to attempt it now and update your score.
              </div>
            )}

            {isAnswered && (
              <div
                style={{
                  marginTop: 20,
                  padding: '16px 18px',
                  borderRadius: 14,
                  background: palette.accentSoftBg,
                  border: `2px solid ${palette.accentSoftBorder}`,
                  fontSize: '0.98rem',
                  lineHeight: 1.6,
                  fontWeight: 700,
                  color: palette.accentSoftText,
                }}
              >
                <strong style={{ fontWeight: 800 }}>System Verified Explanation:</strong>{' '}
                {currentQuestion.explanation || 'No explanation provided.'}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                gap: 12,
                marginTop: 20,
              }}
            >
              <button
                type="button"
                onClick={handleBackQuestion}
                disabled={currentQIndex === 0}
                style={{
                  fontFamily: STUDENT_FONT_FAMILY,
                  flex: 1,
                  padding: '13px 16px',
                  borderRadius: 12,
                  border: `2px solid ${palette.border}`,
                  background: palette.surfaceAlt,
                  color: palette.text,
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  cursor: currentQIndex === 0 ? 'not-allowed' : 'pointer',
                  opacity: currentQIndex === 0 ? 0.5 : 1,
                }}
              >
                ← Back
              </button>

              <button
                type="button"
                onClick={handleNextOrSubmit}
                disabled={savingCatchup}
                className="btn-primary-portal"
                style={{
                  fontFamily: STUDENT_FONT_FAMILY,
                  flex: 2,
                  marginTop: 0,
                  padding: '13px 18px',
                  fontSize: '1rem',
                  fontWeight: 800,
                  borderRadius: 12,
                  background: palette.primary,
                  color: palette.primaryText,
                }}
              >
                {currentQIndex === questions.length - 1
                  ? isReviewMode
                    ? hasCatchupChanges
                      ? savingCatchup
                        ? 'Saving...'
                        : 'Save & Finish Review'
                      : 'Finish Review'
                    : 'Submit Entire Test'
                  : 'Next →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && screen === 'RESULTS' && (
        <div
          className="portal-card"
          style={{
            maxWidth: 560,
            margin: '0 auto',
            textAlign: 'center',
            background: palette.surface,
            border: `2px solid ${palette.border}`,
            borderRadius: 24,
            padding: '28px 24px',
            color: palette.text,
            boxShadow: palette.shadow,
          }}
        >
          <span
            className="badge-bilingual"
            style={{
              background: palette.accentSoftBg,
              color: palette.accentSoftText,
              border: `1.5px solid ${palette.accentSoftBorder}`,
              fontSize: '0.8rem',
              fontWeight: 800,
              padding: '5px 12px',
              borderRadius: 999,
            }}
          >
            TEST COMPLETED
          </span>
          <h2 style={{ margin: '14px 0 8px', fontSize: '1.6rem', fontWeight: 800 }}>
            Your score has been registered securely.
          </h2>
          <p
            style={{
              margin: '0 auto 8px',
              fontSize: '0.96rem',
              ...getContrastTitleStyle(selectedTestNum, isDark, palette),
            }}
          >
            Mock Test {selectedTestNum} — {getMockTestSubject(selectedTestNum)}
          </p>
          <div
            style={{
              fontSize: '2.8rem',
              fontWeight: 800,
              margin: '16px 0 6px',
              color: palette.text,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {score} / {questions.length}
          </div>
          <p
            style={{
              margin: '0 0 14px',
              color: palette.textMuted,
              fontSize: '1.02rem',
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            Accuracy Rate: {accuracyPct}% • Attempted: {attemptedCount} / {questions.length}
          </p>

          <div
            style={{
              width: '100%',
              background: palette.progressTrack,
              borderRadius: 999,
              height: 12,
              overflow: 'hidden',
              marginBottom: 22,
            }}
          >
            <div
              style={{
                width: `${accuracyPct}%`,
                background: accuracyPct >= 50 ? palette.progressFill : '#dc2626',
                height: '100%',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {selectedTestNum !== null && (
              <button
                type="button"
                onClick={() => void enterSubmittedAnswersView(selectedTestNum)}
                style={{
                  fontFamily: STUDENT_FONT_FAMILY,
                  flex: 1,
                  padding: '13px 16px',
                  borderRadius: 12,
                  border: `2px solid ${palette.accentSoftBorder}`,
                  background: palette.accentSoftBg,
                  color: palette.accentSoftText,
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                View Marked Answers
              </button>
            )}

            <button
              type="button"
              onClick={handleReturnToDashboard}
              className="btn-primary-portal"
              style={{
                fontFamily: STUDENT_FONT_FAMILY,
                flex: 1,
                marginTop: 0,
                fontSize: '1rem',
                fontWeight: 800,
                borderRadius: 12,
                background: palette.primary,
                color: palette.primaryText,
              }}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
