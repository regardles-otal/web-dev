'use strict';

function analyzeLeaderboard(players) {
  // 1. Validate the outer array and every player object
  if (!Array.isArray(players) || players.length === 0) {
    return { ok: false, message: 'Invalid input: players must be a non-empty array' };
  }

  for (const player of players) {
    if (!player || typeof player !== 'object' || Array.isArray(player)) {
      return { ok: false, message: 'Invalid player: must be an object' };
    }
    if (typeof player.name !== 'string' || !player.name.trim()) {
      return { ok: false, message: 'Invalid player name: must be a non-empty string' };
    }
    if (!Array.isArray(player.scores) || player.scores.length === 0) {
      return { ok: false, message: 'Invalid player scores: must be a non-empty array' };
    }
    for (const score of player.scores) {
      if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100) {
        return { ok: false, message: 'Invalid score: must be an integer from 0 through 100' };
      }
    }
  }

  // 2. Use map to create enriched player objects (without mutating source arrays/objects)
  const enrichedPlayers = players.map(player => {
    const scores = [...player.scores];
    const total = scores.reduce((sum, s) => sum + s, 0);
    const average = Number((total / scores.length).toFixed(1));
    const best = Math.max(...scores);

    return {
      name: player.name,
      scores,
      total,
      average,
      best
    };
  });

  // 3. Sort the newly created array with a comparator:
  // - average descending
  // - best score descending
  // - name ascending (alphabetical)
  enrichedPlayers.sort((a, b) => {
    if (b.average !== a.average) {
      return b.average - a.average;
    }
    if (b.best !== a.best) {
      return b.best - a.best;
    }
    return a.name.localeCompare(b.name);
  });

  // 4. Use another map to assign sequential rank values starting at 1
  const rankedPlayers = enrichedPlayers.map((player, index) => ({
    ...player,
    scores: [...player.scores],
    rank: index + 1
  }));

  // 5. Build the summary from every individual score in the dataset
  const playerCount = rankedPlayers.length;
  const allScores = rankedPlayers.flatMap(p => p.scores);
  const totalAllScores = allScores.reduce((sum, s) => sum + s, 0);
  const classAverage = Number((totalAllScores / allScores.length).toFixed(1));
  const highestScore = Math.max(...allScores);

  // Return fresh result object
  return {
    ok: true,
    players: rankedPlayers,
    summary: {
      playerCount,
      classAverage,
      highestScore
    }
  };
}
