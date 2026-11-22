import React, { useState } from 'react';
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

export default function App() {
  const [screen, setScreen] = useState<'LOGIN' | 'DASHBOARD' | 'QUIZ' | 'RESULTS'>('LOGIN');
  const [studentId, setStudentId] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [completedTests, setCompletedTests] = useState<number[]>([]);
  const [selectedTestNum, setSelectedTestNum] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) return;
    setLoading(true);
    setLoginError('');

    try {
      const { data: allowed, error: allowedError } = await supabase
        .from('allowed_students')
        .select('*')
        .eq('identifier', studentId.trim())
        .maybeSingle();

      if (allowedError || !allowed) {
        setLoginError('❌ Mobile Number / Email ID not authorized.');
        setLoading(false);
        return;
      }

      const { data: attempts } = await supabase
        .from('test_attempts')
        .select('test_number')
        .eq('student_identifier', studentId.trim());

      if (attempts) {
        setCompletedTests(attempts.map((a: any) => a.test_number));
      }

      setScreen('DASHBOARD');
    } catch (err) {
      setLoginError('Something went wrong. Please check your internet.');
    }
    setLoading(false);
  };

  const startTest = async (testNum: number) => {
    if (completedTests.includes(testNum)) return;
    setLoading(true);
    setSelectedTestNum(testNum);

    const { data: fetchedQuestions, error } = await supabase
      .from('questions')
      .select('*')
      .eq('test_number', testNum);

    if (error || !fetchedQuestions || fetchedQuestions.length === 0) {
      alert('No questions found for this test yet.');
      setLoading(false);
      return;
    }

    setQuestions(fetchedQuestions as Question[]);
    setCurrentQIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setScreen('QUIZ');
    setLoading(false);
  };

  const handleOptionClick = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIndex);
    setIsAnswered(true);

    if (optionIndex === questions[currentQIndex].correct_index) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = async () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setLoading(true);
      if (selectedTestNum) {
        await supabase.from('test_attempts').insert({
          student_identifier: studentId.trim(),
          test_number: selectedTestNum
        });
      }
      setScreen('RESULTS');
      setLoading(false);
    }
  };

  const containerStyle: React.CSSProperties = { maxWidth: '600px', margin: '40px auto', padding: '20px', fontFamily: 'Arial, sans-serif', border: '1px solid #ddd', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', backgroundColor: '#fff' };
  const buttonStyle: React.CSSProperties = { width: '100%', padding: '12px', margin: '8px 0', border: '1px solid #ccc', borderRadius: '6px', textAlign: 'left', cursor: 'pointer', fontSize: '16px', backgroundColor: '#f9f9f9', transition: '0.2s' };

  if (loading) return <div style={containerStyle}><h2>Loading data...</h2></div>;

  if (screen === 'LOGIN') {
    return (
      <div style={containerStyle}>
        <h2 style={{ textAlign: 'center', color: '#2c3e50' }}>Horticulture Assistant Professor Mock Test</h2>
        <p style={{ textAlign: 'center', color: '#7f8c8d' }}>Enter registered Mobile Number or Email to proceed.</p>
        <form onSubmit={handleLogin} style={{ marginTop: '20px' }}>
          <input 
            type="text" 
            placeholder="Mobile No. / Email ID" 
            value={studentId} 
            onChange={(e) => setStudentId(e.target.value)}
            style={{ width: '100%', padding: '12px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid #ccc', fontSize: '16px', marginBottom: '15px' }}
          />
          {loginError && <p style={{ color: 'red', fontSize: '14px' }}>{loginError}</p>}
          <button type="submit" style={{ ...buttonStyle, backgroundColor: '#27ae60', color: 'white', textAlign: 'center', fontWeight: 'bold' }}>Enter Dashboard</button>
        </form>
      </div>
    );
  }

  if (screen === 'DASHBOARD') {
    return (
      <div style={{ ...containerStyle, maxWidth: '800px' }}>
        <h2 style={{ color: '#2c3e50' }}>Welcome, {studentId}</h2>
        <p style={{ color: '#7f8c8d', marginBottom: '20px' }}>Select any Mock Test series to begin. Each test contains 50 exam-level MCQs.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
          {Array.from({ length: 20 }, (_, i) => i + 1).map((testNum) => {
            const isDone = completedTests.includes(testNum);
            return (
              <div 
                key={testNum} 
                onClick={() => startTest(testNum)}
                style={{
                  padding: '20px', borderRadius: '8px', border: '1px solid #ddd', textAlign: 'center',
                  cursor: isDone ? 'not-allowed' : 'pointer',
                  backgroundColor: isDone ? '#e0e0e0' : '#ebf5fb',
                  color: isDone ? '#7f8c8d' : '#2980b9',
                  fontWeight: 'bold', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}
              >
                Test {testNum}
                <div style={{ fontSize: '12px', marginTop: '5px', fontWeight: 'normal' }}>
                  {isDone ? '🔒 Attempted' : '▶️ Start'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (screen === 'QUIZ') {
    const currentQuestion = questions[currentQIndex];
    
    let parsedOptions: string[] = [];
    try {
      parsedOptions = typeof currentQuestion.options === 'string' 
        ? JSON.parse(currentQuestion.options) 
        : currentQuestion.options;
    } catch(e) {
      parsedOptions = (currentQuestion.options as string[]) || [];
    }

    return (
      <div style={containerStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#7f8c8d', marginBottom: '15px' }}>
          <span>Mock Test: <b>{selectedTestNum}</b></span>
          <span>Question: <b>{currentQIndex + 1}/{questions.length}</b></span>
        </div>

        <h3 style={{ color: '#2c3e50', lineHeight: '1.5' }}>{currentQuestion.question_text}</h3>
        
        <div style={{ marginTop: '20px' }}>
          {parsedOptions.map((option, index) => {
            let currentStyle = { ...buttonStyle };
            
            if (isAnswered) {
              if (index === currentQuestion.correct_index) {
                currentStyle.backgroundColor = '#d4edda'; 
                currentStyle.color = '#155724';
                currentStyle.borderColor = '#c3e6cb';
              } else if (index === selectedOption) {
                currentStyle.backgroundColor = '#f8d7da'; 
                currentStyle.color = '#721c24';
                currentStyle.borderColor = '#f5c6cb';
              }
            }

            return (
              <button key={index} onClick={() => handleOptionClick(index)} style={currentStyle} disabled={isAnswered}>
                {option}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderLeft: '5px solid #27ae60', borderRadius: '4px' }}>
            <h4 style={{ margin: '0 0 5px 0', color: '#27ae60' }}>System Verified Explanation:</h4>
            <p style={{ margin: '0', color: '#34495e', fontSize: '15px', lineHeight: '1.4' }}>{currentQuestion.explanation}</p>
            
            <button onClick={nextQuestion} style={{ ...buttonStyle, backgroundColor: '#2980b9', color: 'white', textAlign: 'center', marginTop: '15px', border: 'none', fontWeight: 'bold' }}>
              {currentQIndex === questions.length - 1 ? 'Submit Entire Test' : 'Next Question ➡️'}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (screen === 'RESULTS') {
    const pct = ((score / questions.length) * 100).toFixed(0);
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', fontFamily: 'Arial, sans-serif', border: '1px solid #ddd', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', backgroundColor: '#fff', textAlign: 'center' }}>
        <h2 style={{ color: '#2c3e50' }}>🎉 Test Completed!</h2>
        <p style={{ color: '#7f8c8d' }}>Your score has been registered securely.</p>
        
        <div style={{ margin: '30px 0' }}>
          <div style={{ fontSize: '48px', fontWeight: 'bold', color: Number(pct) >= 50 ? '#27ae60' : '#e74c3c' }}>
            {score} / {questions.length}
          </div>
          <p style={{ margin: '5px 0', fontWeight: 'bold', color: '#34495e' }}>
            Accuracy Rate: {pct}%
          </p>
          
          <div style={{ width: '100%', backgroundColor: '#eee', borderRadius: '10px', height: '20px', overflow: 'hidden', marginBottom: '25px', marginTop: '15px' }}>
            <div style={{ width: `${pct}%`, backgroundColor: Number(pct) >= 50 ? '#27ae60' : '#e74c3c', height: '100%' }}></div>
          </div>
          
          <button onClick={() => {
            supabase.from('test_attempts').select('test_number').eq('student_identifier', studentId.trim())
            .then(({ data }) => {
              if (data) setCompletedTests(data.map((a: any) => a.test_number));
              setScreen('DASHBOARD');
            });
          }} style={{ width: '100%', padding: '12px', margin: '8px 0', border: 'none', borderRadius: '6px', textAlign: 'center', cursor: 'pointer', fontSize: '16px', backgroundColor: '#34495e', color: 'white', fontWeight: 'bold' }}>
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }
  
  return null;
}