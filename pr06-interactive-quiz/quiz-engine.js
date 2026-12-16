'use strict';

const VALID_STATUSES = ['answering', 'review', 'completed'];

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateAndCloneQuestions(questions) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return { ok: false, message: 'Questions must be a non-empty array.' };
  }

  const seenQuestionIds = new Set();
  const clonedQuestions = [];

  for (const question of questions) {
    if (!isPlainObject(question)) {
      return { ok: false, message: 'Each question must be an object.' };
    }
    if (!isNonEmptyString(question.id)) {
      return { ok: false, message: 'Each question must have a non-empty string id.' };
    }
    if (seenQuestionIds.has(question.id)) {
      return { ok: false, message: `Duplicate question id: ${question.id}` };
    }
    seenQuestionIds.add(question.id);

    if (!isNonEmptyString(question.text)) {
      return { ok: false, message: 'Each question must have non-empty text.' };
    }
    if (!Array.isArray(question.answers) || question.answers.length < 2) {
      return { ok: false, message: 'Each question must have at least two answers.' };
    }

    const seenAnswerIds = new Set();
    const clonedAnswers = [];

    for (const answer of question.answers) {
      if (!isPlainObject(answer)) {
        return { ok: false, message: 'Each answer must be an object.' };
      }
      if (!isNonEmptyString(answer.id)) {
        return { ok: false, message: 'Each answer must have a non-empty string id.' };
      }
      if (seenAnswerIds.has(answer.id)) {
        return { ok: false, message: `Duplicate answer id: ${answer.id}` };
      }
      seenAnswerIds.add(answer.id);

      if (!isNonEmptyString(answer.text)) {
        return { ok: false, message: 'Each answer must have non-empty text.' };
      }

      clonedAnswers.push({
        id: answer.id,
        text: answer.text,
      });
    }

    if (!isNonEmptyString(question.correctAnswerId) || !seenAnswerIds.has(question.correctAnswerId)) {
      return { ok: false, message: 'Each question must specify a valid correctAnswerId.' };
    }

    clonedQuestions.push({
      id: question.id,
      text: question.text,
      answers: clonedAnswers,
      correctAnswerId: question.correctAnswerId,
    });
  }

  return { ok: true, questions: clonedQuestions };
}

function validateState(state) {
  if (!isPlainObject(state)) {
    return { ok: false, message: 'Quiz state must be an object.' };
  }

  const questionsCheck = validateAndCloneQuestions(state.questions);
  if (!questionsCheck.ok) {
    return { ok: false, message: 'Quiz state contains invalid questions.' };
  }

  if (
    typeof state.currentIndex !== 'number' ||
    !Number.isInteger(state.currentIndex) ||
    state.currentIndex < 0 ||
    state.currentIndex >= questionsCheck.questions.length
  ) {
    return { ok: false, message: 'Quiz state has an invalid currentIndex.' };
  }

  if (state.selectedAnswerId !== null && !isNonEmptyString(state.selectedAnswerId)) {
    return { ok: false, message: 'Quiz state has an invalid selectedAnswerId.' };
  }

  if (!Array.isArray(state.answers)) {
    return { ok: false, message: 'Quiz state answers must be an array.' };
  }

  for (const record of state.answers) {
    if (
      !isPlainObject(record) ||
      !isNonEmptyString(record.questionId) ||
      !isNonEmptyString(record.answerId) ||
      typeof record.isCorrect !== 'boolean'
    ) {
      return { ok: false, message: 'Quiz state contains an invalid answer record.' };
    }
  }

  if (
    typeof state.score !== 'number' ||
    !Number.isInteger(state.score) ||
    state.score < 0 ||
    state.score > questionsCheck.questions.length
  ) {
    return { ok: false, message: 'Quiz state has an invalid score.' };
  }

  if (typeof state.status !== 'string' || !VALID_STATUSES.includes(state.status)) {
    return { ok: false, message: 'Quiz state has an invalid status.' };
  }

  return { ok: true, questions: questionsCheck.questions };
}

function buildNextState(baseState, clonedQuestions, overrides = {}) {
  return {
    questions: clonedQuestions,
    currentIndex: baseState.currentIndex,
    selectedAnswerId: baseState.selectedAnswerId,
    answers: baseState.answers.map((record) => ({
      questionId: record.questionId,
      answerId: record.answerId,
      isCorrect: record.isCorrect,
    })),
    score: baseState.score,
    status: baseState.status,
    ...overrides,
  };
}

export function createQuiz(questions) {
  const validated = validateAndCloneQuestions(questions);
  if (!validated.ok) {
    return { ok: false, message: validated.message };
  }

  return {
    ok: true,
    state: {
      questions: validated.questions,
      currentIndex: 0,
      selectedAnswerId: null,
      answers: [],
      score: 0,
      status: 'answering',
    },
  };
}

export function selectAnswer(state, answerId) {
  const stateCheck = validateState(state);
  if (!stateCheck.ok) {
    return { ok: false, message: stateCheck.message };
  }

  if (state.status !== 'answering') {
    return { ok: false, message: 'Answers can only be selected while answering.' };
  }

  if (!isNonEmptyString(answerId)) {
    return { ok: false, message: 'Answer id must be a non-empty string.' };
  }

  const currentQuestion = stateCheck.questions[state.currentIndex];
  const answerExists = currentQuestion.answers.some((answer) => answer.id === answerId);
  if (!answerExists) {
    return { ok: false, message: 'Selected answer does not belong to the current question.' };
  }

  return {
    ok: true,
    state: buildNextState(state, stateCheck.questions, {
      selectedAnswerId: answerId,
    }),
  };
}

export function submitAnswer(state) {
  const stateCheck = validateState(state);
  if (!stateCheck.ok) {
    return { ok: false, message: stateCheck.message };
  }

  if (state.status !== 'answering') {
    return { ok: false, message: 'Answer can only be submitted during the answering phase.' };
  }

  if (!isNonEmptyString(state.selectedAnswerId)) {
    return { ok: false, message: 'Select an answer before submitting.' };
  }

  const currentQuestion = stateCheck.questions[state.currentIndex];
  const answerExists = currentQuestion.answers.some(
    (answer) => answer.id === state.selectedAnswerId
  );
  if (!answerExists) {
    return { ok: false, message: 'Selected answer does not belong to the current question.' };
  }

  const alreadySubmitted = state.answers.some(
    (record) => record.questionId === currentQuestion.id
  );
  if (alreadySubmitted) {
    return { ok: false, message: 'Current question has already been submitted.' };
  }

  const isCorrect = state.selectedAnswerId === currentQuestion.correctAnswerId;
  const nextAnswers = [
    ...state.answers.map((record) => ({
      questionId: record.questionId,
      answerId: record.answerId,
      isCorrect: record.isCorrect,
    })),
    {
      questionId: currentQuestion.id,
      answerId: state.selectedAnswerId,
      isCorrect,
    },
  ];

  return {
    ok: true,
    state: buildNextState(state, stateCheck.questions, {
      answers: nextAnswers,
      score: isCorrect ? state.score + 1 : state.score,
      status: 'review',
    }),
  };
}

export function nextQuestion(state) {
  const stateCheck = validateState(state);
  if (!stateCheck.ok) {
    return { ok: false, message: stateCheck.message };
  }

  if (state.status !== 'review') {
    return { ok: false, message: 'Can only advance after submitting and reviewing an answer.' };
  }

  const isLastQuestion = state.currentIndex >= stateCheck.questions.length - 1;
  if (isLastQuestion) {
    return {
      ok: true,
      state: buildNextState(state, stateCheck.questions, {
        selectedAnswerId: null,
        status: 'completed',
      }),
    };
  }

  return {
    ok: true,
    state: buildNextState(state, stateCheck.questions, {
      currentIndex: state.currentIndex + 1,
      selectedAnswerId: null,
      status: 'answering',
    }),
  };
}

export function restartQuiz(state) {
  const stateCheck = validateState(state);
  if (!stateCheck.ok) {
    return { ok: false, message: stateCheck.message };
  }

  return createQuiz(stateCheck.questions);
}
