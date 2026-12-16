import { seedTasks } from './seed-tasks.js';

export function mountTaskBoard(root) {
  if (root) {
    root.innerHTML = '<section class="board-error" role="alert"><h2>Task Board is not implemented yet</h2><p>Complete <code>board-engine.js</code> and <code>board-app.js</code>.</p></section>';
  }
  return { ok: false, message: 'TODO: implement mountTaskBoard.' };
}

if (typeof document !== 'undefined') {
  mountTaskBoard(document.querySelector('#task-board'), { initialTasks: seedTasks, storage: window.localStorage });
}
