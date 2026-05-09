// src/lib/simulation/DebriefEngine.js

/**
 * Produce the always-present outcome clause for the end-game debrief.
 * Reads scenario, victory state, and (where relevant) what was missed.
 * @param {object} state - Final game state
 * @returns {string} Single-sentence outcome description
 */
export function generateOutcomeClause(state) {
  const { scenario, victory, victoryType, lossReason, metrics, victoryConditions } = state;
  const bv = metrics.businessValue;

  if (scenario === 'startup') {
    if (victory && victoryType === 'acquisition') {
      return 'Acquired. The buyer paid for the trajectory you built.';
    }
    if (victory) {
      return `You delivered £${bv}K and made the runway.`;
    }
    if (lossReason === 'fundingPulled') {
      return 'Funding pulled. Investors lost confidence before you could deliver.';
    }
    return 'You ran out of weeks before you ran out of ideas.';
  }

  if (scenario === 'enterprise') {
    if (victory) {
      return `You modernised the system and shipped £${bv}K of value alongside.`;
    }
    const bvMet = bv >= victoryConditions.businessValue;
    const healthMet = metrics.codeHealth >= victoryConditions.codeHealth;
    if (bvMet && !healthMet) {
      return 'You delivered but never dug out. The codebase is still where it was.';
    }
    if (!bvMet && healthMet) {
      return "You modernised the foundation but the business hasn't seen the payoff yet.";
    }
    return "Twenty weeks against a legacy system, and you couldn't shift either lever far enough.";
  }

  // greenfield
  if (victory) {
    return `You built it right from the start and delivered £${bv}K. This is the rarer outcome.`;
  }
  const healthMet = metrics.codeHealth >= victoryConditions.codeHealth;
  if (!healthMet) {
    return 'You hit the number but the foundation cracked. Next quarter starts harder.';
  }
  return 'Even with a clean slate, the trade-offs caught up.';
}
