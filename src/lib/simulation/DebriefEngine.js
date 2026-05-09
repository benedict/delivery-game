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
  const bvMet = bv >= victoryConditions.businessValue;
  const healthMet = metrics.codeHealth >= victoryConditions.codeHealth;
  if (bvMet && !healthMet) {
    return 'You hit the number but the foundation cracked. Next quarter starts harder.';
  }
  return 'Even with a clean slate, the trade-offs caught up.';
}

/**
 * Produce a conditional trade-off clause based on metric extremes at end of game.
 * Returns null when no condition matches. When multiple conditions are true,
 * priority is: crisis code > low satisfaction > acquisition market position > WIP > sustainable growth praise.
 * @param {object} state - Final game state
 * @returns {string|null} Trade-off clause or null
 */
export function generateTradeoffClause(state) {
  const { victory, victoryType, metrics, capacityAllocation } = state;

  // Crisis code on a win — highest-priority warning
  if (victory && metrics.codeHealth < 0) {
    return 'The codebase is fragile. Whatever comes next will be harder than this was.';
  }

  // Low satisfaction on a win
  if (victory && metrics.satisfaction < 20) {
    return 'Customers are not on board with what you shipped.';
  }

  // Acquisition: market position
  if (victory && victoryType === 'acquisition') {
    if (metrics.marketPosition > 70) {
      return 'The story you sold was real — strong market position, healthy team. The buyer got what they paid for.';
    }
    if (metrics.marketPosition < 0) {
      return 'The buyer paid for the brand, not the substance. They will discover this.';
    }
  }

  // High WIP at end (more applicable on losses but works either way)
  const wipCount = capacityAllocation ? Object.keys(capacityAllocation).length : 0;
  if (wipCount > 3) {
    return 'You spent the last weeks spread across too many things at once. Focus would have closed the gap faster.';
  }

  // Sustainable-growth praise (Startup only)
  if (victory && victoryType === 'primary' && state.scenario === 'startup' && metrics.codeHealth > 50) {
    return 'Most teams that hit aggressive targets do it by accumulating debt they\'ll pay back at compound interest. You didn\'t.';
  }

  return null;
}

const CRISIS_EVENT_IDS = new Set([
  'engineeringExodus',
  'securityIncident',
  'customerChurn'
]);

/**
 * Produce a conditional event-driven clause based on what happened during the run.
 * Priority order: engineering exodus > security incident > customer churn > down round threat
 * > big client > clean-run discipline note.
 * @param {object} state - Final game state
 * @returns {string|null} Event clause or null
 */
export function generateEventClause(state) {
  const events = state.history?.events ?? [];
  const ids = new Set(events.map(e => e.id));

  if (ids.has('engineeringExodus')) {
    return 'When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.';
  }
  if (ids.has('securityIncident')) {
    return 'The security incident wasn\'t a freak event. It was the codebase telling you the truth about what shortcuts compound into.';
  }
  if (ids.has('customerChurn')) {
    return 'Delight is a leading indicator of growth. You let it slip and the dashboard caught up.';
  }
  if (ids.has('downRoundThreat')) {
    return 'The down-round threat was a warning, not a punishment. Investors were telling you what they were about to do.';
  }
  if (ids.has('bigClient')) {
    return 'The enterprise deal validated the trajectory. It\'s also a future obligation — large customers expect more, not less.';
  }

  const hadCrisis = events.some(e => CRISIS_EVENT_IDS.has(e.id));
  if (state.victory && !hadCrisis) {
    return 'You navigated the run without a single crisis event. That\'s the discipline most teams don\'t have.';
  }

  return null;
}

/**
 * Compose the full end-game debrief paragraph from up to three conditional clauses.
 * Outcome clause is always present; trade-off and event clauses may be null and are filtered out.
 * @param {object} state - Final game state
 * @returns {string} The full debrief paragraph
 */
export function generateDebrief(state) {
  const clauses = [
    generateOutcomeClause(state),
    generateTradeoffClause(state),
    generateEventClause(state)
  ].filter(Boolean);
  return clauses.join(' ');
}
