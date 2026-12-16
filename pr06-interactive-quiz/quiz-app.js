import { questions } from './questions.js';

export function mountQuiz(root) {
  if (root) root.innerHTML = '<section class="quiz-error" role="alert"><h2>Quiz not implemented yet</h2><p>Complete <code>quiz-engine.js</code> and <code>quiz-app.js</code>.</p></section>';
  return { ok: false, message: 'TODO: implement mountQuiz.' };
}

if (typeof document !== 'undefined') {
  mountQuiz(document.querySelector('#quiz-app'), questions);
}
