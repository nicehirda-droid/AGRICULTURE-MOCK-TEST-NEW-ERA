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

const TOTAL_TESTS = 20;
const PROGRESS_PREFIX = 'agri_new_era_progress_v1';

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
  const [screen, setScreen] = useState<'LOGIN' | 'DASHBOARD' | 'QUIZ' | 'RESULTS'>('LOGIN');
  const [studentId, setStudentId] = useState<string>('');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [agreedDisclaimer, setAgreedDisclaimer] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>('');
  const [completedTests, setCompletedTests] = useState<number[]>([]);
  const [selectedTestNum, setSelectedTestNum] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [answersByQId, setAnswersByQId] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const isDark = theme === 'dark';
  const sessionRef = useRef<{ id: string | null; sid: string | null }>({ id: null, sid: null });

  useEffect(() => {
    sessionRef.current = { id: normalizeIdentifier(studentId) || null, sid: activeSessionId };
  }, [studentId, activeSessionId]);

  const forceLogoutSession = (message: string) => {
    setActiveSessionId(null);
    setSelectedTestNum(null);
    setQuestions([]);
    setCurrentQIndex(0);
    setAnswersByQId({});
    setScreen('LOGIN');
    setLoginError(message);
  };

  // Condition 1: Release remote session on page refresh / tab hide so reloads always start logged out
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

  // Condition 3: Automatically log out the earlier session if another session logs in with the same ID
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

  const releaseCurrentSession = () => {
    const { id, sid } = sessionRef.current;
    if (id && sid) {
      void clearRemoteSessionIfOwner(id, sid);
    }
    setActiveSessionId(null);
  };

  const fetchCompletedTests = async (identifier: string) => {
    const { data: attempts } = await supabase
      .from('agri_new_era_attempts')
      .select('test_number')
      .eq('student_identifier', identifier);

    if (attempts) {
      setCompletedTests(attempts.map((a: { test_number: number }) => a.test_number));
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

      // Condition 2: Claim a fresh session ID in Supabase so any earlier session with this ID is logged out
      const newSessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await claimRemoteSession(normalizedId, newSessionId);

      setStudentId(normalizedId);
      setActiveSessionId(newSessionId);

      await fetchCompletedTests(normalizedId);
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
    const saved = loadSavedProgress(studentId, testNum);
    const validAnswers: Record<number, number> = {};
    for (const q of typedQuestions) {
      if (typeof saved.answers[q.id] === 'number') {
        validAnswers[q.id] = saved.answers[q.id];
      }
    }
    const safeIndex = Math.min(Math.max(saved.currentQIndex, 0), typedQuestions.length - 1);

    setQuestions(typedQuestions);
    setAnswersByQId(validAnswers);
    setCurrentQIndex(safeIndex);
    saveProgressToStorage(studentId, testNum, validAnswers, safeIndex);
    setScore(0);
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
    saveProgressToStorage(studentId, selectedTestNum, updatedAnswers, currentQIndex);
  };

  const calculateScoreFromAnswers = (
    questionList: Question[],
    answerMap: Record<number, number>
  ): number => {
    return questionList.reduce((acc, q) => {
      return answerMap[q.id] === q.correct_index ? acc + 1 : acc;
    }, 0);
  };

  const finishTest = async () => {
    const finalScore = calculateScoreFromAnswers(questions, answersByQId);
    setScore(finalScore);

    if (selectedTestNum !== null && studentId.trim()) {
      const normalizedId = normalizeIdentifier(studentId);
      await supabase.from('agri_new_era_attempts').insert({
        student_identifier: normalizedId,
        test_number: selectedTestNum,
        score: finalScore,
        total_questions: questions.length,
      });
      clearProgressFromStorage(normalizedId, selectedTestNum);
      setCompletedTests((prev) =>
        prev.includes(selectedTestNum) ? prev : [...prev, selectedTestNum]
      );
    }
    setScreen('RESULTS');
  };

  const goToQuestion = (nextIdx: number) => {
    const clampedIdx = Math.min(Math.max(nextIdx, 0), questions.length - 1);
    setCurrentQIndex(clampedIdx);
    if (selectedTestNum !== null) {
      saveProgressToStorage(studentId, selectedTestNum, answersByQId, clampedIdx);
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
    } else {
      setLoading(true);
      await finishTest();
      setLoading(false);
    }
  };

  const handleReturnToDashboard = async () => {
    const normalizedId = normalizeIdentifier(studentId);
    if (normalizedId) {
      await fetchCompletedTests(normalizedId);
    }
    setScreen('DASHBOARD');
  };

  const currentQuestion = questions[currentQIndex];
  const currentOptions = currentQuestion ? parseOptions(currentQuestion.options) : [];
  const selectedOption = currentQuestion ? (answersByQId[currentQuestion.id] ?? null) : null;
  const isAnswered = selectedOption !== null;
  const attemptedCount = Object.keys(answersByQId).length;
  const accuracyPct =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="portal-shell" data-theme={theme}>
      <div className="theme-bar">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        >
          {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      {loading && screen !== 'LOGIN' && (
        <div className="portal-card" style={{ textAlign: 'center' }}>
          <span className="badge-bilingual">Please Wait</span>
          <h2 style={{ margin: '12px 0 0', fontSize: '1.25rem', fontWeight: 800 }}>
            Loading data...
          </h2>
        </div>
      )}

      {!loading && screen === 'LOGIN' && (
        <div className="portal-card">
          <h1 className="portal-title">AGRICULTURE MOCK TEST NEW ERA</h1>
          <div className="portal-badges">
            <span className="badge-bilingual">HINDI / ENGLISH</span>
            <span className="badge-tagline">CHOICE OF BRIGHT MINDS</span>
          </div>
          <p className="portal-subtitle">
            Enter registered Mobile Number or Email to proceed.
          </p>

          <form onSubmit={handleLogin}>
            <input
              type="text"
              className="portal-input"
              placeholder="Mobile No. / Email ID"
              value={studentId}
              onChange={(e) => {
                setStudentId(e.target.value);
                if (loginError) setLoginError('');
              }}
            />

            <label className="disclaimer-box">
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
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: isDark ? 'rgba(239, 68, 68, 0.18)' : '#fef2f2',
                  color: isDark ? '#fca5a5' : '#b91c1c',
                  fontSize: '0.9rem',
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
            >
              {loading ? 'Verifying...' : 'Enter Dashboard'}
            </button>
          </form>
        </div>
      )}

      {!loading && screen === 'DASHBOARD' && (
        <div className="portal-card" style={{ maxWidth: 780 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              marginBottom: 18,
              paddingBottom: 14,
              borderBottom: `1.5px solid ${isDark ? '#334155' : '#cbd5e1'}`,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>
                Welcome, {studentId}
              </h2>
              <p
                style={{
                  margin: '4px 0 0',
                  color: isDark ? '#cbd5e1' : '#334155',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                }}
              >
                Select any Mock Test series to begin. Each test contains 50 exam-level MCQs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                releaseCurrentSession();
                setScreen('LOGIN');
              }}
              style={{
                padding: '9px 15px',
                borderRadius: 10,
                border: `1.5px solid ${isDark ? '#475569' : '#94a3b8'}`,
                background: isDark ? '#1e293b' : '#f1f5f9',
                color: isDark ? '#f8fafc' : '#090d16',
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
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              gap: 14,
            }}
          >
            {Array.from({ length: TOTAL_TESTS }, (_, i) => i + 1).map((testNum) => {
              const isDone = completedTests.includes(testNum);
              const savedForTest = !isDone ? loadSavedProgress(studentId, testNum) : null;
              const savedCount = savedForTest ? Object.keys(savedForTest.answers).length : 0;

              return (
                <div
                  key={testNum}
                  style={{
                    padding: 16,
                    borderRadius: 16,
                    border: isDone
                      ? `1.5px solid ${isDark ? '#475569' : '#94a3b8'}`
                      : `1.5px solid ${isDark ? '#166534' : '#86efac'}`,
                    background: isDone
                      ? isDark
                        ? '#1e293b'
                        : '#e2e8f0'
                      : isDark
                      ? '#0f2419'
                      : '#f0fdf4',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <span className={isDone ? 'badge-tagline' : 'badge-bilingual'}>
                      Test {testNum}
                    </span>
                    <h3 style={{ margin: '10px 0 4px', fontSize: '1.05rem', fontWeight: 800 }}>
                      Mock Test {testNum}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: isDark ? '#cbd5e1' : '#334155',
                      }}
                    >
                      {isDone
                        ? 'Attempted'
                        : savedCount > 0
                        ? `Saved: ${savedCount} / 50`
                        : '50 MCQs • Bilingual'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isDone || loading}
                    onClick={() => startTest(testNum)}
                    className="btn-primary-portal"
                    style={{ marginTop: 0, padding: '9px 12px', fontSize: '0.9rem' }}
                  >
                    {isDone ? 'Attempted' : savedCount > 0 ? 'Resume Test' : 'Start Test'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && screen === 'QUIZ' && currentQuestion && (
        <div className="portal-card" style={{ maxWidth: 680 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              fontSize: '0.9rem',
              fontWeight: 800,
              color: isDark ? '#86efac' : '#15803d',
            }}
          >
            <span>Mock Test: {selectedTestNum}</span>
            <span>
              Question {currentQIndex + 1} / {questions.length} • Saved: {attemptedCount}
            </span>
          </div>

          <div
            style={{
              height: 8,
              background: isDark ? '#1e293b' : '#cbd5e1',
              borderRadius: 999,
              overflow: 'hidden',
              marginBottom: 20,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${((currentQIndex + 1) / questions.length) * 100}%`,
                background: 'linear-gradient(90deg, #15803d, #22c55e)',
                transition: 'width 0.25s ease',
              }}
            />
          </div>

          <h2
            style={{
              margin: '0 0 18px',
              fontSize: '1.16rem',
              lineHeight: 1.6,
              fontWeight: 800,
            }}
          >
            {currentQuestion.question_text}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {currentOptions.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correct_index;

              let bg = isDark ? '#1e293b' : '#f8fafc';
              let border = isDark ? '#475569' : '#94a3b8';
              let color = isDark ? '#f8fafc' : '#090d16';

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
                    padding: '13px 15px',
                    borderRadius: 12,
                    border: `1.5px solid ${border}`,
                    background: bg,
                    color,
                    fontSize: '0.98rem',
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    cursor: isAnswered ? 'default' : 'pointer',
                  }}
                >
                  <strong style={{ marginRight: 8, fontWeight: 800 }}>
                    {String.fromCharCode(65 + idx)}.
                  </strong>
                  {option}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              style={{
                marginTop: 18,
                padding: 15,
                borderRadius: 12,
                background: isDark ? 'rgba(251, 191, 36, 0.14)' : '#fef3c7',
                border: `1.5px solid ${isDark ? '#d97706' : '#f59e0b'}`,
                fontSize: '0.92rem',
                fontWeight: 700,
                color: isDark ? '#fde68a' : '#451a03',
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
              marginTop: 18,
            }}
          >
            <button
              type="button"
              onClick={handleBackQuestion}
              disabled={currentQIndex === 0}
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: 12,
                border: `1.5px solid ${isDark ? '#475569' : '#94a3b8'}`,
                background: isDark ? '#1e293b' : '#f1f5f9',
                color: isDark ? '#f8fafc' : '#090d16',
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
              className="btn-primary-portal"
              style={{ flex: 2, marginTop: 0 }}
            >
              {currentQIndex === questions.length - 1
                ? 'Submit Entire Test'
                : 'Next →'}
            </button>
          </div>
        </div>
      )}

      {!loading && screen === 'RESULTS' && (
        <div className="portal-card" style={{ textAlign: 'center' }}>
          <span className="badge-bilingual">Test Completed</span>
          <h2 style={{ margin: '14px 0 8px', fontSize: '1.55rem', fontWeight: 800 }}>
            Your score has been registered securely.
          </h2>
          <div
            style={{
              fontSize: '2.6rem',
              fontWeight: 800,
              margin: '16px 0 6px',
              color: accuracyPct >= 50 ? (isDark ? '#4ade80' : '#15803d') : '#ef4444',
            }}
          >
            {score} / {questions.length}
          </div>
          <p
            style={{
              margin: '0 0 14px',
              color: isDark ? '#e2e8f0' : '#1e293b',
              fontWeight: 800,
            }}
          >
            Accuracy Rate: {accuracyPct}%
          </p>

          <div
            style={{
              width: '100%',
              background: isDark ? '#1e293b' : '#cbd5e1',
              borderRadius: 999,
              height: 12,
              overflow: 'hidden',
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: `${accuracyPct}%`,
                background: accuracyPct >= 50 ? '#16a34a' : '#dc2626',
                height: '100%',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleReturnToDashboard}
            className="btn-primary-portal"
          >
            Return to Dashboard
          </button>
        </div>
      )}
    </div>
  );
}