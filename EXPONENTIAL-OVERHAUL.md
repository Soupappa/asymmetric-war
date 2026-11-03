# Asymmetric Wars — Exponential Overhaul

## Product thesis

Asymmetric Wars is a pedagogical war machine. Its late game must not be
triggered by elapsed time or by a hidden difficulty multiplier. It emerges
from investments made by both camps.

The intended paradox is:

```text
offensive throughput ~= defensive absorption
durable strategic movement ~= 0
resource destruction -> exponential
```

The player repeatedly solves a real tactical problem. The opponent then buys
the counter, restoring roughly the same balance at a much higher material and
financial scale.

## Non-negotiable rules

1. No time-triggered combat multiplier.
2. No phase label may modify gameplay. Phases describe the observed scale.
3. Growth comes from purchased upgrades, milestone transformations, and their
   interactions.
4. Scale physical throughput — production, salvos, targets, debris — instead
   of merely inflating hit points and damage.
5. Both AIs use the same upgrade economy as the player.
6. Large visual swarms are aggregated in the engine and renderer.
7. The interface must show the contradiction between activity and strategic
   movement, not bury it in the combat log.

## Core model

Each side grows across several multiplicative dimensions:

```text
industrial output = income x production lines x batch size x cadence
offensive pressure = output x payload multiplicity x target coverage
defensive absorption = systems x reload x targets per interception
```

Repeatable upgrades provide continuous geometric growth. Every fifth level is
a milestone that opens another dimension: parallel lines, larger batches,
multi-targeting, fragmentation, or kill chains.

### Regime identity

- Distributed income and production
- Drone carriers releasing microswarms
- Recursive warhead fragmentation
- Hydra-like replication and redundancy
- Victory through saturation and political exhaustion

### Coalition identity

- Credit-backed industrial mobilization
- Parallel precision-strike production
- Networked interception and target sharing
- Multi-target precision systems
- Survival through automation, at an accelerating financial cost

## Pedagogical accounting

Material accounting is initially an observational layer, not another spendable
currency. The game translates actions into estimated dollars and material:

- coalition procurement and upkeep;
- regime weapons, infrastructure, and research;
- weapons committed to battle;
- objects intercepted or destroyed;
- durable strategic change.

The central late-game metric is the **Cost of the Status Quo**:

```text
status quo cost = cumulative resources committed / (1 + durable progress)
```

The UI pairs it with burn rate, material turned into debris, time since the
last durable strategic change, and the current industrial scale.

## Implementation sequence

### 0. Preserve and measure — complete

- Immutable classic tag and independent folder snapshot
- Dedicated feature branch
- Seeded random generator
- Deterministic headless runner
- Batch metrics and replay tests

### 1. Exponential engine — complete

- Repeatable industrial upgrades for both camps
- Five-level milestone transformations
- Aggregated payload and interception multiplicity
- Upgrade-driven industrial scale classifier
- AI research priorities for the new counter cycles

### 2. Accounting and telemetry — complete

- Per-tick procurement and destruction ledger
- Burn-rate window
- Durable-progress tracking
- Status-quo cost and stalemate duration
- Log-scale simulation reports

### 3. Readable war-room UI — complete

- Unified situation, status-quo accounting, absurd bulletin, and combat log
- Battlefield preserved as the dominant visual mass
- One-line segmented stockpile controls
- Economic, intelligence, construction, and special actions in compact grids
- State-driven faction borders: Coalition current and Regime ember grains
- Degraded and defeat states visible through unstable or collapsing outlines
- Complex doctrine and upgrade cards intentionally preserved

### 4. Guided tutorial campaign

- Feature-gated mission director
- Coalition and Regime learning tracks
- Deterministic threats and checkpoints
- Objectives that require performing, not merely reading
- Final unguided skirmish

### 5. Balance loop

1. Coarse parameter sweep over fixed seeds.
2. Compare win rate, duration, industrial scale, burn, and strategic movement.
3. Change one parameter family at a time.
4. Replay identical seeds.
5. Validate finalists over all scenarios and a larger seed set.
6. Conduct novice and expert playtests.

## Current validation snapshot

- Classic AI quick check: 5 games, 40% Coalition / 60% Regime, median 518 ticks.
- Countered exponential run: unresolved after 1,000 ticks.
- Final industrial scale: x7,112.
- Resources committed: approximately $2.79 trillion.
- Final Coalition economy and support: 100 / 100.
- Strategic result: durable status quo despite escalating physical throughput.

The playable **Le Trou Noir** scenario reproduces this advanced starting
condition without changing the balance configuration or using a clock trigger.

## Acceptance targets

- The late game is reachable through investment, never through elapsed time.
- At least two orders of magnitude separate early and late throughput.
- A stable match can consume exponentially more resources with little durable
  strategic movement.
- Missing one counter milestone creates a visible but recoverable breakthrough.
- Standard AI-vs-AI results remain inside a tunable competitive band.
- The renderer stays responsive during the largest simulated salvos.
- A novice can explain the objective and choose a relevant next action after
  the guided campaign.

