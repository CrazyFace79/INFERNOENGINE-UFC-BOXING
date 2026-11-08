/**
 * JSDoc type definitions for clarity.
 * @typedef {import('../types/index.js').Fighter} Fighter
 * @typedef {import('../types/index.js').FootballTeam} FootballTeam
 */

/**
 * Calculates the win probability for two fighters based on their stats.
 * Uses a weighted scoring system.
 * @param {Fighter} fighter1 - The first fighter's stats.
 * @param {Fighter} fighter2 - The second fighter's stats.
 * @returns {{fighter1: number, fighter2: number, confidence: number}} An object containing win probabilities for each fighter and a confidence score.
 */
export const calculateWinProbability = (fighter1, fighter2) => {
  const weights = {
    winRate: 0.25,
    strikeAccuracy: 0.15,
    takedownAccuracy: 0.15,
    knockoutPower: 0.2,
    defense: 0.15,
    recentForm: 0.1,
  };

  const getFormScore = (form) => (form.filter(r => r === 'win').length / form.length) || 0.5;

  const score1 = 
    (fighter1.winRate / 100) * weights.winRate +
    (fighter1.strikeAccuracy / 100) * weights.strikeAccuracy +
    (fighter1.takedownAccuracy / 100) * weights.takedownAccuracy +
    (fighter1.knockoutPower / 100) * weights.knockoutPower +
    (fighter1.defense / 100) * weights.defense +
    getFormScore(fighter1.recentForm) * weights.recentForm;

  const score2 = 
    (fighter2.winRate / 100) * weights.winRate +
    (fighter2.strikeAccuracy / 100) * weights.strikeAccuracy +
    (fighter2.takedownAccuracy / 100) * weights.takedownAccuracy +
    (fighter2.knockoutPower / 100) * weights.knockoutPower +
    (fighter2.defense / 100) * weights.defense +
    getFormScore(fighter2.recentForm) * weights.recentForm;

  const totalScore = score1 + score2;
  if (totalScore === 0) return { fighter1: 0.5, fighter2: 0.5, confidence: 0.5 };
  
  const prob1 = score1 / totalScore;
  const prob2 = score2 / totalScore;

  // Confidence is based on the difference in scores
  const confidence = 0.5 + Math.abs(score1 - score2);

  return { fighter1: prob1, fighter2: prob2, confidence: Math.min(confidence, 0.95) };
};

/**
 * Calculates the win probability for two teams based on their stats.
 * @param {FootballTeam} team1 - The first team's stats.
 * @param {FootballTeam} team2 - The second team's stats.
 * @returns {{team1: number, team2: number, draw: number, confidence: number}} An object containing win probabilities and a confidence score.
 */
export const calculateTeamWinProbability = (team1, team2) => {
    const weights = {
        winRate: 0.3,
        offensiveRating: 0.25,
        defensiveRating: 0.25,
        recentForm: 0.1,
        h2h: 0.1,
    };

    const getFormScore = (form) => (form.filter(r => r === 'win').length / form.length) || 0.5;

    const score1 =
        (team1.winRate / 100) * weights.winRate +
        (team1.offensiveRating / 150) * weights.offensiveRating + // Normalize against a max possible rating
        ((150 - team1.defensiveRating) / 150) * weights.defensiveRating +
        getFormScore(team1.recentForm) * weights.recentForm +
        (team1.h2hWins / 10) * weights.h2h +
        (team1.isHome ? 0.05 : 0); // Home advantage

    const score2 =
        (team2.winRate / 100) * weights.winRate +
        (team2.offensiveRating / 150) * weights.offensiveRating +
        ((150 - team2.defensiveRating) / 150) * weights.defensiveRating +
        getFormScore(team2.recentForm) * weights.recentForm +
        ((10 - team1.h2hWins) / 10) * weights.h2h +
        (team2.isHome ? 0.05 : 0);

    const totalScore = score1 + score2;
    if (totalScore === 0) return { team1: 0.4, team2: 0.4, draw: 0.2, confidence: 0.5 };

    let prob1 = score1 / totalScore;
    let prob2 = score2 / totalScore;

    // Introduce draw probability, taking it from the stronger team's win prob slightly less
    const drawProbability = Math.max(0.1, 1 - Math.abs(prob1 - prob2) - 0.5);
    const totalWinProb = prob1 + prob2;
    prob1 = (prob1 / totalWinProb) * (1 - drawProbability);
    prob2 = (prob2 / totalWinProb) * (1 - drawProbability);

    const confidence = 0.5 + Math.abs(score1 - score2);

    return {
        team1: prob1,
        team2: prob2,
        draw: drawProbability,
        confidence: Math.min(confidence, 0.95)
    };
};