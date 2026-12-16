import { fetchGitHubProfile } from './profile-api.js';

// Practical 8 work file.
// Build the request-state UI described in the course contract.

export function mountProfileExplorer(
  root,
  { requestProfile = fetchGitHubProfile, AbortControllerClass = globalThis.AbortController } = {},
) {
  void root;
  void requestProfile;
  void AbortControllerClass;
  return { ok: false, message: 'Not implemented.' };
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('#profile-explorer');
  if (root) mountProfileExplorer(root);
}
