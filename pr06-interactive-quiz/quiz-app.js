'use strict';

import * as questionsModule from './questions.js';
import {
  createQuiz,
  selectAnswer,
  submitAnswer,
  nextQuestion,
  restartQuiz,
} from './quiz-engine.js';

const activeCleanups = new WeakMap();

const defaultQuestions = Array.isArray(questionsModule.default)
  ? questionsModule.default
  : Array.isArray(questionsModule.questions)
    ? questionsModule.questions
    : Array.isArray(questionsModule.quizQuestions)
      ? questionsModule.quizQuestions
      : Object.values(questionsModule).find((value) => Array.isArray(value));

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function findActionTarget(rawTarget, root) {
  let node = rawTarget;
  while (node && node !== root) {
    if (typeof node.getAttribute === 'function' && node.getAttribute('data-action')) {
      return node;
    }
    node = node.parentNode || node.parentElement || null;
  }
  return null;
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

  root.innerHTML = `
    <section class="quiz-card" aria-live="polite">
      <p class="quiz-progress">Completed</p>
      <h2>Quiz Results</h2>
      <p class="score">Score: ${state.score} / ${total}</p>
      <p>You answered ${state.score} out of ${total} questions correctly.</p>
      <button type="button" class="primary" data-action="restart">
        Restart Quiz
      </button>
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

      return `
        <button
          type="button"
          class="answer"
          role="radio"
          aria-checked="${isSelected ? 'true' : 'false'}"
          aria-disabled="${isReview ? 'true' : 'false'}"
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
      <p class="feedback ${latestRecord?.isCorrect ? 'correct' : 'incorrect'}" role="status" aria-live="polite">
        ${
          latestRecord?.isCorrect
            ? `Correct! "${escapeHtml(correctAnswer ? correctAnswer.text : '')}" is right.`
            : `Incorrect. Correct answer: "${escapeHtml(correctAnswer ? correctAnswer.text : '')}".`
        }
      </p>
    `
    : '';

  const actionButtonMarkup = isReview
    ? `
      <button type="button" class="primary" data-action="next">
        ${isLastQuestion ? 'Next: View Results' : 'Next Question'}
      </button>
    `
    : `
      <button
        type="button"
        class="primary"
        data-action="submit"
        ${state.selectedAnswerId === null ? 'disabled' : ''}
      >
        Submit
      </button>
    `;

  root.innerHTML = `
    <section class="quiz-card">
      <p class="quiz-progress">Question ${currentNumber} / ${total}</p>
      <h2 id="quiz-question-title">${escapeHtml(question.text)}</h2>

      <div class="answers" role="radiogroup" aria-labelledby="quiz-question-title">
        ${answersMarkup}
      </div>

      ${feedbackMarkup}

      ${actionButtonMarkup}
    </section>
  `;
}

export function mountQuiz(root, questions = defaultQuestions) {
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
    const target = findActionTarget(event.target, root);
    if (!target) {
      return;
    }

    if (target.disabled || (typeof target.hasAttribute === 'function' && target.hasAttribute('disabled'))) {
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

if (typeof document !== 'undefined') {
  const autoMount = () => {
    const root = document.getElementById('quiz-app');
    if (root && Array.isArray(defaultQuestions)) {
      mountQuiz(root, defaultQuestions);
    }
  };

  if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', autoMount, { once: true });
  } else {
    autoMount();
  }
}
