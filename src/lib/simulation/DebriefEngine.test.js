import { describe, it, expect } from 'vitest';
import { generateOutcomeClause, generateTradeoffClause, generateEventClause, generateDebrief } from './DebriefEngine.js';

function buildState(overrides = {}) {
  return {
    scenario: 'startup',
    victory: false,
    victoryType: null,
    lossReason: null,
    metrics: {
      capacity: 100,
      codeHealth: 50,
      satisfaction: 50,
      marketPosition: 50,
      businessValue: 0,
      investorConfidence: 50
    },
    week: 12,
    victoryConditions: { businessValue: 500, weeks: 12 },
    history: { events: [] },
    ...overrides
  };
}

describe('DebriefEngine - generateOutcomeClause', () => {
  it('startup primary win names BV delivered', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, businessValue: 540 }
    });
    expect(generateOutcomeClause(state)).toBe('You delivered £540K and made the runway.');
  });

  it('startup acquisition win frames the buyer paying for trajectory', () => {
    const state = buildState({ victory: true, victoryType: 'acquisition' });
    expect(generateOutcomeClause(state)).toBe('Acquired. The buyer paid for the trajectory you built.');
  });

  it('startup funding-pulled loss names the trust collapse', () => {
    const state = buildState({ victory: false, lossReason: 'fundingPulled' });
    expect(generateOutcomeClause(state)).toBe('Funding pulled. Investors lost confidence before you could deliver.');
  });

  it('startup time-out loss frames the runway running out of weeks', () => {
    const state = buildState({ victory: false, lossReason: 'timeOut' });
    expect(generateOutcomeClause(state)).toBe('You ran out of weeks before you ran out of ideas.');
  });

  it('legacy primary win names modernisation plus BV', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, businessValue: 420, codeHealth: 55 }
    });
    expect(generateOutcomeClause(state)).toBe('You modernised the system and shipped £420K of value alongside.');
  });

  it('legacy time-out, BV met but health missed', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 400, codeHealth: 50, weeks: 20 },
      metrics: { ...buildState().metrics, businessValue: 410, codeHealth: 30 }
    });
    expect(generateOutcomeClause(state)).toBe('You delivered but never dug out. The codebase is still where it was.');
  });

  it('legacy time-out, health met but BV missed', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 400, codeHealth: 50, weeks: 20 },
      metrics: { ...buildState().metrics, businessValue: 250, codeHealth: 60 }
    });
    expect(generateOutcomeClause(state)).toBe('You modernised the foundation but the business hasn\'t seen the payoff yet.');
  });

  it('legacy time-out, both missed', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 400, codeHealth: 50, weeks: 20 },
      metrics: { ...buildState().metrics, businessValue: 200, codeHealth: 20 }
    });
    expect(generateOutcomeClause(state)).toBe('Twenty weeks against a legacy system, and you couldn\'t shift either lever far enough.');
  });

  it('greenfield primary win names "rarer outcome"', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, businessValue: 620, codeHealth: 75 }
    });
    expect(generateOutcomeClause(state)).toBe('You built it right from the start and delivered £620K. This is the rarer outcome.');
  });

  it('greenfield time-out, BV missed', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 600, codeHealth: 70, weeks: 15 },
      metrics: { ...buildState().metrics, businessValue: 380, codeHealth: 75 }
    });
    expect(generateOutcomeClause(state)).toBe('Even with a clean slate, the trade-offs caught up.');
  });

  it('greenfield time-out, code health dropped below target', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 600, codeHealth: 70, weeks: 15 },
      metrics: { ...buildState().metrics, businessValue: 620, codeHealth: 40 }
    });
    expect(generateOutcomeClause(state)).toBe('You hit the number but the foundation cracked. Next quarter starts harder.');
  });

  it('greenfield time-out, both BV and health missed', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 600, codeHealth: 70, weeks: 15 },
      metrics: { ...buildState().metrics, businessValue: 300, codeHealth: 40 }
    });
    expect(generateOutcomeClause(state)).toBe('Even with a clean slate, the trade-offs caught up.');
  });
});

describe('DebriefEngine - generateTradeoffClause', () => {
  it('returns null when no trade-off condition matches', () => {
    const state = buildState({ victory: true, victoryType: 'primary' });
    expect(generateTradeoffClause(state)).toBeNull();
  });

  it('startup primary win with healthy code praises sustainable growth', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 60, satisfaction: 50, marketPosition: 50 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'Most teams that hit aggressive targets do it by accumulating debt they\'ll pay back at compound interest. You didn\'t.'
    );
  });

  it('any win with crisis code names the fragility', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -10 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The codebase is fragile. Whatever comes next will be harder than this was.'
    );
  });

  it('any win with low satisfaction names the customer disconnect', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 50, satisfaction: 15 }
    });
    expect(generateTradeoffClause(state)).toBe('Customers are not on board with what you shipped.');
  });

  it('acquisition with high market position validates the buyer', () => {
    const state = buildState({
      victory: true,
      victoryType: 'acquisition',
      metrics: { ...buildState().metrics, codeHealth: 50, marketPosition: 80 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The story you sold was real — strong market position, healthy team. The buyer got what they paid for.'
    );
  });

  it('acquisition with low market position names the buyer\'s mistake', () => {
    const state = buildState({
      victory: true,
      victoryType: 'acquisition',
      metrics: { ...buildState().metrics, codeHealth: 50, marketPosition: -10 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The buyer paid for the brand, not the substance. They will discover this.'
    );
  });

  it('high WIP at end names focus deficit', () => {
    const state = buildState({
      victory: false,
      lossReason: 'timeOut',
      metrics: { ...buildState().metrics, codeHealth: 50 },
      capacityAllocation: { a: 25, b: 25, c: 25, d: 25 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'You spent the last weeks spread across too many things at once. Focus would have closed the gap faster.'
    );
  });

  it('crisis code beats low satisfaction (single clause priority)', () => {
    // Both conditions are true; only one clause should be returned
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -20, satisfaction: 10 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The codebase is fragile. Whatever comes next will be harder than this was.'
    );
  });
});

describe('DebriefEngine - generateEventClause', () => {
  it('returns null when no notable event pattern is present', () => {
    const state = buildState({
      history: { events: [{ id: 'investorCheckIn', week: 4 }] }
    });
    expect(generateEventClause(state)).toBeNull();
  });

  it('engineering exodus dominates other events', () => {
    const state = buildState({
      history: { events: [
        { id: 'engineeringExodus', week: 7 },
        { id: 'customerChurn', week: 9 }
      ]}
    });
    expect(generateEventClause(state)).toBe(
      'When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.'
    );
  });

  it('security incident surfaces shortcuts-compound framing', () => {
    const state = buildState({
      history: { events: [{ id: 'securityIncident', week: 8 }] }
    });
    expect(generateEventClause(state)).toBe(
      'The security incident wasn\'t a freak event. It was the codebase telling you the truth about what shortcuts compound into.'
    );
  });

  it('customer churn surfaces leading-indicator framing', () => {
    const state = buildState({
      history: { events: [{ id: 'customerChurn', week: 6 }] }
    });
    expect(generateEventClause(state)).toBe(
      'Delight is a leading indicator of growth. You let it slip and the dashboard caught up.'
    );
  });

  it('big client deal surfaces obligation framing on a win', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      history: { events: [{ id: 'bigClient', week: 5 }] }
    });
    expect(generateEventClause(state)).toBe(
      'The enterprise deal validated the trajectory. It\'s also a future obligation — large customers expect more, not less.'
    );
  });

  it('down round threat is the warning before funding pulled', () => {
    const state = buildState({
      lossReason: 'fundingPulled',
      history: { events: [{ id: 'downRoundThreat', week: 6 }] }
    });
    expect(generateEventClause(state)).toBe(
      'The down-round threat was a warning, not a punishment. Investors were telling you what they were about to do.'
    );
  });

  it('clean run with no crisis events earns the discipline note', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      history: { events: [{ id: 'investorCheckIn', week: 4 }, { id: 'investorCheckIn', week: 8 }] }
    });
    expect(generateEventClause(state)).toBe(
      'You navigated the run without a single crisis event. That\'s the discipline most teams don\'t have.'
    );
  });
});

describe('DebriefEngine - generateDebrief', () => {
  it('returns just the outcome clause when neither trade-off nor event clause applies', () => {
    const state = buildState({
      victory: false,
      lossReason: 'timeOut',
      metrics: { ...buildState().metrics, codeHealth: 50, businessValue: 100 },
      history: { events: [{ id: 'investorCheckIn', week: 4 }] }
    });
    expect(generateDebrief(state)).toBe('You ran out of weeks before you ran out of ideas.');
  });

  it('joins outcome and trade-off clauses when both apply', () => {
    const state = buildState({
      victory: false,
      lossReason: 'timeOut',
      metrics: { ...buildState().metrics, codeHealth: -10, businessValue: 100 },
      capacityAllocation: { a: 25, b: 25, c: 25, d: 25 },
      history: { events: [{ id: 'investorCheckIn', week: 4 }] }
    });
    expect(generateDebrief(state)).toBe(
      'You ran out of weeks before you ran out of ideas. You spent the last weeks spread across too many things at once. Focus would have closed the gap faster.'
    );
  });

  it('joins outcome and event clauses when trade-off does not apply', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 50, businessValue: 540 },
      history: { events: [{ id: 'engineeringExodus', week: 7 }] }
    });
    expect(generateDebrief(state)).toBe(
      'You delivered £540K and made the runway. When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.'
    );
  });

  it('joins all three clauses when all apply', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -10, businessValue: 540 },
      history: { events: [{ id: 'engineeringExodus', week: 7 }] }
    });
    expect(generateDebrief(state)).toBe(
      'You delivered £540K and made the runway. The codebase is fragile. Whatever comes next will be harder than this was. When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.'
    );
  });
});
