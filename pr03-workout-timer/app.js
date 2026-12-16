'use strict';

function createWorkoutPlan(rounds, workSeconds, restSeconds) {
  // 1. Validate all arguments (integers and correct ranges)
  if (
    typeof rounds !== 'number' || !Number.isInteger(rounds) || rounds < 1 || rounds > 20 ||
    typeof workSeconds !== 'number' || !Number.isInteger(workSeconds) || workSeconds < 5 || workSeconds > 3600 ||
    typeof restSeconds !== 'number' || !Number.isInteger(restSeconds) || restSeconds < 0 || restSeconds > 1800
  ) {
    return { ok: false, message: 'Invalid arguments for workout plan' };
  }

  // 2. Create steps array and totalDuration counter
  const steps = [];
  let totalDuration = 0;

  // 3. Loop from round 1 through rounds
  for (let i = 1; i <= rounds; i++) {
    // 4. Add a work step for every round
    steps.push({
      type: 'work',
      duration: workSeconds,
      round: i
    });
    totalDuration += workSeconds;

    // 5. Add rest only when rest is non-zero and the round is not the last one
    if (restSeconds > 0 && i < rounds) {
      steps.push({
        type: 'rest',
        duration: restSeconds,
        round: i
      });
      totalDuration += restSeconds;
    }
  }

  // 6. Return successful result object
  return {
    ok: true,
    steps,
    totalDuration
  };
}

function formatDuration(totalSeconds) {
  // Validate totalSeconds or handle non-numbers gracefully if needed
  if (typeof totalSeconds !== 'number' || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return '00:00';
  }

  // 6. Implement formatDuration with division, remainder, and padStart
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
}
