<script>
  import { generateDebrief } from '$lib/simulation/DebriefEngine.js';
  import { getScenario } from '$lib/simulation/ScenarioDefinitions.js';

  export let state;
  export let onPlayAgain = () => {};

  let showDeepDive = false;

  $: scenario = getScenario(state.scenario);
  $: debrief = generateDebrief(state);

  $: outcomeLabel = (() => {
    if (state.victory && state.victoryType === 'acquisition') return 'Acquired';
    if (state.victory) return 'Victory';
    if (state.lossReason === 'fundingPulled') return 'Funding Pulled';
    return 'Time\'s Up';
  })();

  $: outcomeStyle = (() => {
    if (state.victory && state.victoryType === 'acquisition') return 'from-fuchsia-500 to-purple-500';
    if (state.victory) return 'from-emerald-500 to-teal-500';
    return 'from-rose-500 to-red-500';
  })();

  $: crisisCount = (state.history?.events ?? []).filter(e =>
    ['securityIncident', 'customerChurn', 'engineeringExodus'].includes(e.id)
  ).length;

  $: bigClientCount = (state.history?.events ?? []).filter(e => e.id === 'bigClient').length;
</script>

<div class="max-w-3xl mx-auto bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
  <!-- Outcome banner -->
  <div class="bg-gradient-to-r {outcomeStyle} border-b-4 border-black p-6 text-center">
    <h2 class="text-4xl font-black text-white uppercase">{outcomeLabel}</h2>
    <p class="text-sm font-bold text-white mt-2">Week {state.week} of {state.victoryConditions.weeks}</p>
  </div>

  <!-- Scorecard -->
  <div class="p-6 space-y-4 border-b-4 border-black">
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div class="bg-amber-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-amber-950 uppercase mb-1">Business Value</div>
        <div class="text-2xl font-black text-black">£{state.metrics.businessValue}K</div>
        <div class="text-xs font-bold text-gray-700">target £{state.victoryConditions.businessValue}K</div>
      </div>
      <div class="bg-emerald-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-emerald-950 uppercase mb-1">Code Health</div>
        <div class="text-2xl font-black text-black">{state.metrics.codeHealth}</div>
      </div>
      <div class="bg-rose-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-rose-950 uppercase mb-1">Satisfaction</div>
        <div class="text-2xl font-black text-black">{state.metrics.satisfaction}</div>
      </div>
      <div class="bg-violet-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-violet-950 uppercase mb-1">Market Position</div>
        <div class="text-2xl font-black text-black">{state.metrics.marketPosition}</div>
      </div>
      {#if scenario.mechanics?.investorConfidence}
        <div class="bg-fuchsia-100 border-2 border-black p-3">
          <div class="text-xs font-bold text-fuchsia-950 uppercase mb-1">Investor Confidence</div>
          <div class="text-2xl font-black text-black">{state.metrics.investorConfidence}</div>
        </div>
      {/if}
    </div>
    <div class="text-sm font-bold text-gray-700">
      {crisisCount} crisis {crisisCount === 1 ? 'event' : 'events'}
      {#if bigClientCount > 0}, {bigClientCount} big-client {bigClientCount === 1 ? 'deal' : 'deals'}{/if}
      across the run.
    </div>
  </div>

  <!-- Debrief paragraph -->
  <div class="p-6 space-y-4 border-b-4 border-black bg-amber-50">
    <h3 class="text-lg font-black text-black uppercase">What Happened</h3>
    <p class="text-base font-bold text-gray-800 leading-relaxed">
      {debrief}
    </p>
  </div>
</div>
