<script lang="ts">
  import Row from "./components/Row.svelte"
  import { COLUMN_COUNT, ROW_COUNT } from "./constants"
  import {
    getNextInputRecommendations,
    updateCandidates,
    type WordleHint,
  } from "./utils"
  import { fiveLengthWords } from "./dictionary"

  let candidates: string[] = $state(fiveLengthWords)
  let allStepHints: (WordleHint | null)[][] = $state(
    Array(ROW_COUNT).fill(Array(COLUMN_COUNT).fill(null))
  )
  let recommendations: string[] = $state([])

  let currentStepHints = $derived(
    allStepHints[allStepHints.length - 1].flatMap((hint) => hint ?? [])
  )

  let alreadyTypedCharacters = $derived([
    ...new Set(allStepHints.flat().flatMap((hint) => hint?.character ?? [])),
  ])

  let focusedFlags: boolean[] = $state([
    true,
    ...Array(ROW_COUNT - 1).fill(false),
  ])

  function solve() {
    candidates = updateCandidates(candidates, currentStepHints)
    recommendations = getNextInputRecommendations(
      fiveLengthWords,
      alreadyTypedCharacters
    )
  }

  $effect(() => {
    console.log($state.snapshot(allStepHints))
  })
</script>

{#each allStepHints as _, rowIndex}
  <Row
    bind:hints={allStepHints[rowIndex]}
    focus={focusedFlags[rowIndex]}
    onclick={() => {
      if (
        rowIndex > 0 &&
        allStepHints[rowIndex - 1].some((hint) => hint === null)
      )
        return // return if the previous row is not inputed

      focusedFlags = focusedFlags.map((_, i) => i === rowIndex)
    }}
  />
{/each}

<h2>candidates</h2>
<ul>
  {#each candidates.slice(0, 10) as candidate}
    <li>{candidate}</li>
  {/each}
</ul>

<h2>recommendations for the next input</h2>
<ul>
  {#each recommendations as recommendation}
    <li>{recommendation}</li>
  {/each}
</ul>

<style>
  :global(*) {
    box-sizing: border-box;
  }
</style>
