/**
 * [기말고사 과제물 제출 : 어플리케이션 제작]
 * 주제: 자유주제 (성인 ADHD 자가진단 및 집중 케어 트래커)
 * 형태: 리액트 (React) pc/mobile
 * * AI 코드 활용 출처 명시:
 * - 본 프로그램의 ASRS 진단 로직, 데일리 트래커 및 뽀모도로 타이머 기능은 AI와 협업하여 작성하였습니다.
 */

import { useState, useEffect } from "react";
import "./App.css";

const questions = [
  "1. 어떤 일의 어려운 부분은 다 해놓고, 마무리를 못해 곤란을 겪은 적이 있습니까?",
  "2. 체계적인 조직화가 필요한 일을 할 때 순서대로 진행하기 어렵습니까?",
  "3. 약속이나 해야 할 일을 잊어버려 곤란을 겪은 적이 있습니까?",
  "4. 골치 아픈 일을 시작하는 것을 미루거나 피하는 경우가 있습니까?",
  "5. 오래 앉아 있어야 할 때 손발을 만지작거리거나 몸을 조바심 내며 움직입니까?",
  "6. 마치 모터가 달린 것처럼 과도하게 활동적으로 움직이는 경우가 있습니까?"
];

function App() {
  // 화면 전환 및 설문 상태
  const [step, setStep] = useState(1); // 1: 진단, 2: 메인 대시보드
  const [answers, setAnswers] = useState(Array(6).fill(null));
  
  // 트래커 상태
  const [tracker, setTracker] = useState({
    tookMedication: false,
    screenTimeOver: false,
    focusedTask: false,
  });
  const [rewardMessage, setRewardMessage] = useState("");

  // 뽀모도로 타이머 상태
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  // 타이머 로직 효과
  useEffect(() => {
    let interval = null;
    if (timerActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((secondsLeft) => secondsLeft - 1);
      }, 1000);
    } else if (timerActive && secondsLeft === 0) {
      clearInterval(interval);
      setTimerActive(false);
      if (!isBreak) {
        setRewardMessage("🎯 25분 집중 완료! 뇌에 휴식을 주세요 (+도파민 충전)");
        setSecondsLeft(5 * 60); // 5분 휴식으로 전환
        setIsBreak(true);
      } else {
        setRewardMessage("⚡ 휴식 끝! 다시 집중해 볼까요?");
        setSecondsLeft(25 * 60); // 25분 집중으로 전환
        setIsBreak(false);
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, secondsLeft, isBreak]);

  // 타이머 시간 포맷 (MM:SS)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // 설문지 답변 선택
  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  // 진단 제출
  const handleCalculate = () => {
    if (answers.includes(null)) {
      alert("모든 문항에 답변해주세요!");
      return;
    }
    setStep(2);
  };

  // ADHD 위험도 계산
  const highRiskCount = answers.filter(ans => ans === "자주" || ans === "매우 자주").length;
  const isHighRisk = highRiskCount >= 4;

  // 트래커 토글 및 즉각적 보상 메시지
  const handleTrackerChange = (key) => {
    const nextState = !tracker[key];
    setTracker({ ...tracker, [key]: nextState });
    
    if (nextState) {
      const messages = [
        "멋져요! 한 걸음 더 나아갔습니다. 🎉",
        "대단해요! 도파민을 올바른 곳에 쓰셨군요. 💪",
        "성공입니다! 자신을 칭찬해 주세요. ⭐"
      ];
      setRewardMessage(messages[Math.floor(Math.random() * messages.length)]);
      setTimeout(() => setRewardMessage(""), 3000);
    }
  };

  return (
    <div className="adhd-container">
      <header className="app-header">
        <h1>🧠 FocusMind Plus</h1>
        <p>성인 ADHD 인지행동 케어 시스템</p>
      </header>

      {/* 보상 알림 레이어 */}
      {rewardMessage && <div className="reward-toast">{rewardMessage}</div>}

      {/* 1단계: 진단 스크린 */}
      {step === 1 && (
        <div className="card animate-fade-in">
          <h2>📋 성인 ADHD 선별검사 (WHO ASRS v1.1)</h2>
          <p className="subtitle">지난 6개월 동안 겪은 빈도를 정확하게 선택해 주세요.</p>
          
          <div className="question-list">
            {questions.map((q, index) => (
              <div key={index} className="question-item">
                <p className="q-text">{q}</p>
                <div className="options">
                  {["전혀 없음", "가끔", "자주", "매우 자주"].map((opt) => (
                    <label key={opt} className={`radio-label ${answers[index] === opt ? "selected" : ""}`}>
                      <input
                        type="radio"
                        name={`q-${index}`}
                        value={opt}
                        checked={answers[index] === opt}
                        onChange={() => handleAnswerChange(index, opt)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button className="submit-btn" onClick={handleCalculate}>
            종합 분석 결과 및 솔루션 확인
          </button>
        </div>
      )}

      {/* 2단계: 메인 대시보드 (결과 + 타이머 + 트래커) */}
      {step === 2 && (
        <div className="dashboard-grid">
          
          {/* 왼쪽: 진단 피드백 */}
          <div className="card result-card">
            <h2>📊 의학적 분석 리포트</h2>
            <div className={`status-badge ${isHighRisk ? "risk" : "safe"}`}>
              {isHighRisk ? "⚠️ 고위험군: 상담 권장" : "✅ 양호: 정상 범위"}
            </div>
            <p className="result-desc">
              {isHighRisk 
                ? `정밀 진단 기준 문항 6개 중 ${highRiskCount}개에서 임상적 의미가 있는 빈도가 확인됩니다. 일상 생활의 집중도 향상을 위해 아래 솔루션 도구(타이머/트래커)를 적극 활용해 보세요.`
                : `현재 주의집중 및 행동 제어 능력이 안정적인 편입니다. 예방 차원에서 일과 트래킹을 유지하는 것을 권장합니다.`}
            </p>
            <button className="retry-btn" onClick={() => { setStep(1); setAnswers(Array(6).fill(null)); }}>
              검사 다시 받기
            </button>
          </div>

          {/* 오른쪽: 뽀모도로 집중 타이머 */}
          <div className="card timer-card">
            <h2>⏱️ ADHD 전용 마이크로 타이머</h2>
            <p className="subtitle">뇌가 지치지 않도록 25분 집중 후 5분 휴식을 강제합니다.</p>
            <div className={`timer-display ${isBreak ? "break" : "work"}`}>
              {formatTime(secondsLeft)}
              <span className="timer-mode-text">{isBreak ? "REST TIME" : "FOCUS TIME"}</span>
            </div>
            <div className="timer-controls">
              <button onClick={() => setTimerActive(!timerActive)} className="control-btn toggle">
                {timerActive ? "일시정지" : "집중 시작"}
              </button>
              <button onClick={() => { setTimerActive(false); setSecondsLeft(25*60); setIsBreak(false); }} className="control-btn reset">
                리셋
              </button>
            </div>
          </div>

          {/* 하단: 데일리 행동 트래커 */}
          <div className="card tracker-card full-width">
            <h2>📅 오늘의 행동 트래커 & 도파민 피드백</h2>
            <p className="subtitle">수행 직후 체크하여 작은 성공 경험(도파민 보상)을 축적하세요.</p>
            
            <div className="tracker-list">
              <label className={`tracker-item ${tracker.tookMedication ? "checked" : ""}`}>
                <input 
                  type="checkbox" 
                  checked={tracker.tookMedication} 
                  onChange={() => handleTrackerChange("tookMedication")} 
                />
                <div className="tracker-text">
                  <strong>💊 규칙적인 처방약 복용</strong>
                  <p>정해진 시간에 복용하여 전두엽의 인지 기능을 유지합니다.</p>
                </div>
              </label>

              <label className={`tracker-item ${tracker.screenTimeOver ? "checked" : ""}`}>
                <input 
                  type="checkbox" 
                  checked={tracker.screenTimeOver} 
                  onChange={() => handleTrackerChange("screenTimeOver")} 
                />
                <div className="tracker-text">
                  <strong>📱 디지털 숏폼(릴스/쇼츠) 디톡스</strong>
                  <p>자극적인 무한 스크롤을 제한하여 도파민 수용체를 보호합니다.</p>
                </div>
              </label>

              <label className={`tracker-item ${tracker.focusedTask ? "checked" : ""}`}>
                <input 
                  type="checkbox" 
                  checked={tracker.focusedTask} 
                  onChange={() => handleTrackerChange("focusedTask")} 
                />
                <div className="tracker-text">
                  <strong>🎯 태스크 쪼개서 실행하기</strong>
                  <p>큰 계획을 마이크로 단위로 나누어 실행 장벽을 낮췄습니다.</p>
                </div>
              </label>
            </div>

            <div className="progress-section">
              <h3>오늘의 행동 달성도</h3>
              <div className="progress-bar-bg">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${(Object.values(tracker).filter(Boolean).length / 3) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default App;
