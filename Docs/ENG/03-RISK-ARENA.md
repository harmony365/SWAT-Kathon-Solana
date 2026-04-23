# Risk Arena (RiskArenaBuilder)

## Goal
Allow designing a full forensic strategy in 7 steps and produce an operational YAML for SWAT.

## Step Flow
1. Identity: metadata, owners, tags, and notes.
2. Target: entity type, chain, and address scope.
3. Hypothesis: attacker, objective, narrative, and prediction model.
4. Signals: macro and individual signal selection.
5. Sequence: timeline of the attack with editable steps.
6. Scoring: base score, cap, and per-signal modifiers.
7. Response: automated actions and SLA.

## Changes Implemented in This Iteration
- Removed top header 1..7 buttons.
- Kept a single step bar inside the wizard.
- Standardized visual/form pattern in steps 1,2,3 to align with 4,5,6,7.
- Improved copy and operational focus in steps 4,5,6,7.
- Applied section-based coloring in the YAML block.
- Added dedicated vertical scroll in YAML area for long strategies.

## Side Preview
- YAML tab: section-based colored render.
- Validate tab: base completeness checks.
- Score tab: total score + modifier breakdown.

## Scoring Rules
- Total score = `base + sum(signal modifiers)`.
- Cap (`scoreCap`) is applied as upper bound.
