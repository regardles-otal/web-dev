// Practical 8 work file.
// Implement the public functions described in the course contract.

export function normalizeUsername(value) {
  // TODO: validate and normalize a GitHub username.
  return { ok: false, kind: 'invalid-input', message: 'Not implemented.' };
}

export function mapGitHubProfile(payload) {
  // TODO: validate and map the GitHub API payload.
  return { ok: false, kind: 'validation', message: 'Not implemented.' };
}

export async function fetchGitHubProfile(username, { signal, fetchImpl = globalThis.fetch } = {}) {
  // TODO: request, classify, and map the profile response.
  void username;
  void signal;
  void fetchImpl;
  return { ok: false, kind: 'http', message: 'Not implemented.' };
}
