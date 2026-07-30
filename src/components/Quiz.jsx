import React, { useState } from 'react';

export default function Quiz({ question, options, correctAnswer, explanation }) {
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const isCorrect = selected === correctAnswer;

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleReset = () => {
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <div className="quiz-container">
      <div className="quiz-question">❓ {question}</div>
      <div className="quiz-options">
        {options.map((option, index) => (
          <label key={index} className="quiz-option" style={{ cursor: 'pointer' }}>
            <input
              type="radio"
              name="quiz-option"
              value={index}
              checked={selected === index}
              onChange={(e) => {
                if (!submitted) {
                  setSelected(parseInt(e.target.value));
                }
              }}
              disabled={submitted}
              style={{ cursor: 'pointer' }}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={selected === null}
          style={{
            marginTop: '15px',
            padding: '8px 16px',
            backgroundColor: selected !== null ? '#2563eb' : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: selected !== null ? 'pointer' : 'not-allowed',
            fontWeight: '600',
            fontSize: '14px',
            transition: 'all 0.2s ease',
          }}
        >
          Check Answer
        </button>
      ) : (
        <>
          <div className={`quiz-result ${isCorrect ? 'correct' : 'incorrect'}`}>
            {isCorrect ? '✅ Correct!' : '❌ Incorrect'}
            {!isCorrect && ` (Correct answer: ${options[correctAnswer]})`}
          </div>
          {explanation && (
            <div
              style={{
                marginTop: '12px',
                padding: '12px',
                backgroundColor: 'var(--ifm-color-primary-lightest)',
                borderRadius: '6px',
                fontSize: '14px',
                color: 'var(--ifm-color-content)',
                lineHeight: '1.6',
              }}
            >
              <strong>💡 Explanation:</strong> {explanation}
            </div>
          )}
          <button
            onClick={handleReset}
            style={{
              marginTop: '12px',
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: 'var(--ifm-color-primary)',
              border: '2px solid var(--ifm-color-primary)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              transition: 'all 0.2s ease',
            }}
          >
            Try Again
          </button>
        </>
      )}
    </div>
  );
}
