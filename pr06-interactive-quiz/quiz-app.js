'use strict';

import {
  createQuiz,
  selectAnswer,
  submitAnswer,
  nextQuestion,
  restartQuiz,
} from './quiz-engine.js';

const activeCleanups = new WeakMap();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderError(root, message) {
  root.innerHTML = `
    <div class="quiz-error" role="alert">
      <p>${escapeHtml(message || 'Unable to load quiz data.')}</p>
    </div>
  `;
}

function renderCompleted(root, state) {
  const total = state.questions.length;
  const reviewItems = state.questions
    .map((question, index) => {
      const record = state.answers.find((item) => item.questionId === question.id);
      const chosenAnswer = question.answers.find((ans) => ans.id === record?.answerId);
      const correctAnswer = question.answers.find((ans) => ans.id === question.correctAnswerId);
      const isCorrect = Boolean(record?.isCorrect);

      return `
        <li class="quiz-summary-item ${isCorrect ? 'is-correct' : 'is-incorrect'}">
          <p><strong>${index + 1}. ${escapeHtml(question.text)}</strong></p>
          <p>Your answer: ${escapeHtml(chosenAnswer ? chosenAnswer.text : 'None')} (${isCorrect ? 'Correct' : 'Incorrect'})</p>
          ${isCorrect ? '' : `<p>Correct answer: ${escapeHtml(correctAnswer ? correctAnswer.text : '')}</p>`}
        </li>
      `;
    })
    .join('');

  root.innerHTML = `
    <section class="quiz-card quiz-completed" aria-live="polite">
      <h2>Quiz Completed</h2>
      <p class="quiz-score">Score: <strong>${state.score} / ${total}</strong></p>
      <ul class="quiz-summary-list">
        ${reviewItems}
      </ul>
      <div class="quiz-actions">
        <button type="button" class="quiz-btn quiz-btn-primary" data-action="restart">
          Restart Quiz
        </button>
      </div>
    </section>
  `;
}

function renderActiveQuestion(root, state) {
  const total = state.questions.length;
  const currentNumber = state.currentIndex + 1;
  const question = state.questions[state.currentIndex];
  const isReview = state.status === 'review';
  const isLastQuestion = state.currentIndex === total - 1;

  const latestRecord = isReview ? state.answers[state.answers.length - 1] : null;
  const correctAnswer = question.answers.find((ans) => ans.id === question.correctAnswerId);

  const answersMarkup = question.answers
    .map((answer) => {
      const isSelected = state.selectedAnswerId === answer.id;
      const isCorrectChoice = isReview && answer.id === question.correctAnswerId;
      const isWrongSelection = isReview && isSelected && !isCorrectChoice;

      const classes = ['quiz-option'];
      if (isSelected) classes.push('is-selected');
      if (isCorrectChoice) classes.push('is-correct');
      if (isWrongSelection) classes.push('is-incorrect');

      return `
        <button
          type="button"
          role="radio"
          class="${classes.join(' ')}"
          aria-checked="${isSelected ? 'true' : 'false'}"
          data-action="select-answer"
          data-answer-id="${escapeHtml(answer.id)}"
          ${isReview ? 'disabled' : ''}
        >
          ${escapeHtml(answer.text)}
        </button>
      `;
    })
    .join('');

  const feedbackMarkup = isReview
    ? `
      <div class="quiz-feedback ${latestRecord?.isCorrect ? 'is-correct' : 'is-incorrect'}" role="status" aria-live="polite">
        ${
          latestRecord?.isCorrect
            ? `Correct! "${escapeHtml(correctAnswer ? correctAnswer.text : '')}" is right.`
            : `Incorrect. Correct answer: "${escapeHtml(correctAnswer ? correctAnswer.text : '')}".`
        }
      </div>
    `
    : '';

  const primaryActionMarkup = isReview
    ? `
      <button type="button" class="quiz-btn quiz-btn-primary" data-action="next">
        ${isLastQuestion ? 'Next: View Results' : 'Next Question'}
      </button>
    `
    : `
      <button
        type="button"
        class="quiz-btn quiz-btn-primary"
        data-action="submit"
        ${state.selectedAnswerId === null ? 'disabled' : ''}
      >
        Submit
      </button>
    `;

  root.innerHTML = `
    <section class="quiz-card">
      <header class="quiz-header">
        <p class="quiz-progress">Question ${currentNumber} / ${total}</p>
        <p class="quiz-running-score">Score: ${state.score}</p>
      </header>

      <h2 id="quiz-question-heading" class="quiz-question">${escapeHtml(question.text)}</h2>

      <div class="quiz-options" role="radiogroup" aria-labelledby="quiz-question-heading">
        ${answersMarkup}
      </div>

      ${feedbackMarkup}

      <div class="quiz-actions">
        ${primaryActionMarkup}
        <button type="button" class="quiz-btn quiz-btn-secondary" data-action="restart">
          Restart Quiz
        </button>
      </div>
    </section>
  `;
}

export function mountQuiz(root, questions) {
  if (!root || typeof root !== 'object' || typeof root.addEventListener !== 'function') {
    return { ok: false, message: 'A valid root DOM element is required.' };
  }

  const previousCleanup = activeCleanups.get(root);
  if (typeof previousCleanup === 'function') {
    previousCleanup();
  }

  const initialResult = createQuiz(questions);
  if (!initialResult.ok) {
    renderError(root, initialResult.message);
    return { ok: false, message: initialResult.message };
  }

  let state = initialResult.state;

  function render() {
    if (state.status === 'completed') {
      renderCompleted(root, state);
    } else {
      renderActiveQuestion(root, state);
    }
  }

  function handleRootClick(event) {
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!target || !root.contains(target)) {
      return;
    }

    const action = target.getAttribute('data-action');
    let transitionResult = null;

    if (action === 'select-answer') {
      const answerId = target.getAttribute('data-answer-id');
      transitionResult = selectAnswer(state, answerId);
    } else if (action === 'submit') {
      transitionResult = submitAnswer(state);
    } else if (action === 'next') {
      transitionResult = nextQuestion(state);
    } else if (action === 'restart') {
      transitionResult = restartQuiz(state);
    }

    if (transitionResult && transitionResult.ok) {
      state = transitionResult.state;
      render();
    }
  }

  root.addEventListener('click', handleRootClick);
  activeCleanups.set(root, () => {
    root.removeEventListener('click', handleRootClick);
  });

  render();
  return { ok: true };
}
