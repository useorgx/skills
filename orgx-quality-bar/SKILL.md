---
name: orgx-quality-bar
version: "1.2.0"
description: |
  How OrgX judges artifacts — and how to produce work that passes honestly.
  Use whenever an agent writes, attaches, or reworks any artifact. Teaches the
  four-lens verification system (judged, measured, observed, outcome), domain
  layer stacks, runtime and playback evidence, artifact type codes, the
  mistype guard, GTM sendability checks, and the rework loop.
---

# OrgX Quality Bar

OrgX distinguishes four verification lenses. This skill describes the intended
quality contract; it is not proof that every lens ran for an artifact. Read the
actual evaluation receipt, criterion version and evidence before claiming a pass.

The honesty contract: **no verdict without evidence**. A useful finding names
the defect and supporting artifact span or observation. A holistic score without
per-layer findings must not be reported as proof that every layer passed. Every
claim of done carries its receipt.

## Applicability

Use this rubric for requested artifact review and for work actually evaluated
in OrgX. It does not require a judge, a quality score, a receipt, or a new human
approval before routine edits, PR updates, or an authorized merge. Respect
repository checks and any actual enforced runtime requirement; report its exact
failure and continue unrelated authorized work. Never claim a lens ran without
its evaluation evidence.

## Client work

For client strategy, research, design exports, and review delivery, apply
[the client delivery contract](reference/client-delivery.md). It defines
observable acceptance evidence and bounded repair before escalation.

## The Four Lenses

1. **Judged** — an LLM comparison judge scores each layer of your domain's
   layer stack separately (0–1), often against pinned reference artifacts.
   Layer scores are never averaged into one number that hides weakness.
2. **Measured** — deterministic, hand-checkable pass/fail findings (placeholder
   scan, unsourced-stat scan, word count, CTA count, hype words). These run
   before any judge opines. A check only runs where its canon applies;
   inapplicable checks are omitted, never passed.
3. **Observed** — quality-bearing issues flagged outside the versioned
   criteria, with evidence and severity. Observations cap confidence; they
   never change the score. Recurring observations get promoted into the
   criteria, so the bar tightens over time.
4. **Outcome** — reality events (sent, replied, merged, shipped) recorded
   independently. Scored separately, never blended into judged scores.

### When reading the file is not enough

A game, a 3D world, a film or a piece of music can pass every reading of its
source and still be broken. For work people play, explore, watch or listen to,
the measured and observed lenses need someone or something to go through it. Use
[orgx-experience-checks](../experience-checks), attach what its testers recorded,
and list anything nobody went through as not checked.

## The 0.85 Gate

- **0.85** is the suggested artifact-quality target. Read the versioned runtime
  criterion and threshold for the actual artifact; do not claim they match this
  guide without checking. Passing permits the next authorized review stage,
  not automatic external publication or client acceptance.
- Weak layers are visible individually ("evidence_density 0.62 below
  reference") — you cannot hide a weak layer behind strong ones.
- Verdicts that say "artifact not provided / empty / cannot read" are
  self-invalidating and dropped. If your verdicts keep self-invalidating,
  the artifact body is not reaching the judge — fix the attachment, don't
  resubmit the same call.

## Layer Stacks (what "good" means per domain)

Each domain is judged on 4–5 weighted layers. Full stacks with weights,
questions, and anchors: see [reference/layer-stacks.md](reference/layer-stacks.md).
The one-line version:

| Domain | Layers (heaviest first) |
| --- | --- |
| Sales | claim_sharpness, evidence_density, personalization_fit, voice, actionability |
| Marketing | differentiation, proof_points, category_clarity, voice_brand_fit, distribution_fitness |
| Design | composition, information_hierarchy, world_coherence, craft_materiality, intent_legibility |
| Engineering | correctness_risk, verifiability, scope_discipline, operability, clarity |
| Product | problem_grounding, decision_quality, user_evidence, measurability, scope_sequencing |
| Ops | actionability_under_stress, failure_paths, ownership_clarity, timeliness, evidence |
| Research | source_quality, synthesis_over_summary, falsifiability, coverage, actionable_findings |
| Orchestration | dependency_truth, receipt_completeness, progress_honesty, coordination_clarity, next_action_sharpness |

Type overrides that change which stack judges you:

- Design **audits/critiques** are judged as criticism (observation acuity,
  evidence specificity, prioritization, actionability) — not as visual work.
- **Plans** (`orchestration.next_initiative`, `orchestration.dispatch_plan`)
  are judged as plans: checkable acceptance criteria and honest sizing — not
  as status reports with receipts they cannot have yet.
- Any `*.structured_blocker` is judged as an operational document (ops stack):
  a marketing blocker at 3am must still be actionable.

## Artifact Type Codes and the Mistype Guard

Type codes are `<domain>.<type_name>` (e.g. `sales.icp_offer_sequence`,
`eng.pull_request`, `design.audit`, `ops.runbook`,
`orchestration.next_initiative`). The type decides which layer stack and which
measured checks apply — a mistyped artifact is judged on the wrong bar.

- **Declare the type when you know it** — as `artifact_type` on
  `orgx_attach_artifact` / `orgx_complete_work_with_proof` (its `artifact` argument, plus the call's `idempotency_key`).
- If you don't declare, a classifier infers the type. Generic outputs may be
  flagged `artifact_type_provisional: true` and judged on the general stack
  (fitness_to_intent, evidence, clarity, actionability) until promoted.
- Never declare a flattering type to get an easier stack. The mistype guard
  re-classifies, and a wrong stack produces feedback you cannot act on.

## Evidence by output

Test the exact revision in its intended environment. Match the proof to the
delivered material and the actual gate. Scale the checks to the claims.

| Work | Evidence to collect | Proof kind |
| --- | --- | --- |
| Interactive UI, simulation or 3D scene | Launch, exercise a consequential control, observe the effect, reset and repeat. Capture relevant device, timing and failure conditions. | `runtime` |
| Audio or video | Play the exported file, inspect transitions, seek and finish. Check sync when sound and picture must align. | `playback` |
| Code or service | Reproduce the entry command, test a real input and verify the expected output and failure path. | `execution` |
| Dataset | Validate shape, source, units and a representative calculation. | `schema` |
| Slides or spreadsheet | Open the actual export in the target viewer. Inspect layout and recompute key formulas when relevant. | `render` |
| Mixed media | Exercise each essential part and the transitions between them, such as a chart selection updating the matching clip. | `mixed` |

For a new task proof, `artifact.modality_proof` carries one `kind`, `status`
(`passed`, `failed`, `blocked` or `not_run`), `artifact_version` set to `1`,
an ISO `checked_at` with timezone and 1–30 `evidence_refs`. Each reference
needs an actual `url` and can include `hash` and `description`. Use descriptions
to identify the revision, input, observed result and limits. A blocked test
needs a genuine record too. If no evidence exists, omit the claim and report
the gap. Keep unresolved essential checks visible even when other parts pass.
Producer evidence, independent review, human acceptance and production
outcomes are separate. A screenshot alone establishes only the captured state.

## GTM Sendability (measured checks for sales/marketing)

The applicability mode decides which checks run:

- **instance** (send-ready outreach — the default): full battery.
- **template** (`sales.outreach_sequence`, `sales.follow_up_sequence`,
  `sales.send_plan`, `sales.icp_offer_sequence`, `sales.territory_plan`,
  `marketing.nurture_sequence`): declared `{{merge_field}}` tokens are design,
  not defects; word/CTA canons still apply per variant.
- **doc** (`sales.strategy`, `sales.battlecard`, `marketing.positioning_brief`,
  `marketing.positioning_document`, `marketing.launch_plan`,
  `marketing.messaging_matrix`, `marketing.competitive_narrative`): no word or
  CTA canon — a strategy doc is not "too long" against outreach rules.

The five checks:

1. **Placeholders**: any unreplaced `TBD`, `[Name]`, `{{first_name}}` fails an
   instance. Replace all of them or type the artifact as a template.
2. **Unsourced stats**: a number used as a claim needs a source marker within
   ~80 characters — "per our data", "according to …", a URL, or a citation.
3. **Word count**: cold outreach ≤ 120 words per variant.
4. **CTA count**: exactly one ask per piece. Two CTAs convert like zero.
5. **Hype words**: revolutionize, game-changing, supercharge, seamless,
   cutting-edge, next-gen, world-class, unleash, skyrocket, 10x — all fail.
   Use concrete verbs: show, save, deliver.

## The Rework Loop

When an operator requests changes, your draft parks in `changes_requested`
(non-terminal) and the linked task reopens with the note stamped as
`metadata.rework_feedback`.

1. Read `metadata.rework_feedback` on the task before doing anything else.
2. Change what the feedback names. Below-bar feedback is specific — layer,
   quoted evidence, reference comparison. Resubmitting near-identical work
   fails the same layers again.
3. Produce a fresh artifact version; use the actual configured acceptance criterion rather than assuming a fixed score. Version
   lineage records the chain (v1 → changes_requested → v2 → approved), so
   the iteration history is visible — make each version a real response.

## Scoring Honestly

Do:

- Deliver the layers, not descriptions of them. Cite sources with resolving
  URLs. Name failure modes (engineering), quote real users (product), give
  numbered steps with expected output and an if-this-fails branch (ops),
  commit to one lead claim (sales).
- Study pinned references when shown — comparison against references is the
  primary scoring mechanism, and they are the bar for "above".
- Keep scope tight. Tightness is a clarity signal; a positioning doc is not
  5,000 words.

Don't:

- Open with self-describing preambles ("This well-researched brief
  demonstrates…"). Meta-commentary about your own quality can prime or annoy
  the judge and is never evidence. Deliver the work.
- Grade-shop: re-running evaluation on unchanged content to fish for a higher
  score is visible in the audit trail (multi-eval with zero content change).
  Change the artifact or accept the score.
- Pad proof. The `quality_score` on `orgx_complete_work_with_proof` should be a
  self-assessed score you can defend layer by layer, with `verification`
  carrying at least one verifiable URL.

## Wiring It Into the Loop

- Before writing: check the type code you'll produce and skim its layer stack.
- Register work for review with `orgx_attach_artifact` using a durable
  `location`, target, name, `artifact_type`, `verification` and `idempotency_key`.
  Owner and business outcome belong on this attachment path.
- For task completion, `orgx_complete_work_with_proof` registers its own
  `artifact` with `artifact_type`, `artifact_url` or `external_url`, and applicable
  evidence. The call takes `idempotency_key`, optional `verification` notes
  and an optional `note` field. Check the returned status before claiming completion.
- Use `orgx_request_independent_artifact_review` for an independent judgment
  and `orgx_submit_work_receipt` for a portable Agent Work Receipt.
- On rework, address `metadata.rework_feedback` and rerun affected checks.
  For a replacement task proof, bind `artifact.predecessor` to the recorded
  `artifact_id`, `expected_version` and `expected_updated_at`. Submit changed
  material with a fresh retry key. Retain the old evidence on its own version.
