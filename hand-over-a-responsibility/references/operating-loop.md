# Operate and evaluate a delegated responsibility

## Contents

- [Discover actual work](#discover-actual-work)
- [Establish the agreement](#establish-the-agreement)
- [Resolve an exception](#resolve-an-exception)
- [Reconcile promised and actual state](#reconcile-promised-and-actual-state)
- [Revise and retire knowledge](#revise-and-retire-knowledge)
- [Evaluate incremental value](#evaluate-incremental-value)
- [Engage the owner and close the review](#engage-the-owner-and-close-the-review)

## Discover actual work

Start with one recent instance and its source artifacts. Ask the producer and
acceptor what they actually did, checked, rejected, and waited for. Separate
their accounts if their interests or definitions of success differ.

Record:

| Question | Evidence to seek |
| --- | --- |
| What starts the work? | An actual request, event, or dated obligation. |
| Who owns and accepts it? | Named roles and current authority. |
| What must change? | An observable result in the destination system. |
| What does the person keep checking? | The actual checks, time, and reasons. |
| What failure matters? | A concrete rejected or costly prior instance. |
| What would they delegate next? | A specific next instance or commitment. |

Treat enthusiasm, a meeting, a draft, and a payment as distinct observations.
Do not infer willingness to pay from compliments or model-generated personas.
An internal or founder-operated demonstration does not count as outside use.

## Establish the agreement

Reuse the current operating process and linked work. Add the following facts
to its readable plan; do not invent a second task hierarchy or storage system:

- Responsibility and intended result in the owner's words.
- Accountable owner, operator, acceptor, and their authority.
- In-scope work, authorized systems/effects, budget, and material exclusions.
- Trigger, cadence/timezone where applicable, next due date, and review date.
- Exact acceptance criteria, delivered subject/version, observation source,
  observation window, and what would disprove success.
- Human attention budget covering setup and operation; agreed exception path.
- The existing alternative, pilot hypothesis, and decision if it fails.

Preserve draft, confirmed, active, due, attempted, observed, verified, accepted,
and outcome states separately. Reuse server-returned states rather than
implementing this list as a parallel state machine. If a state is unavailable,
say what cannot be established and which observation would resolve it.

Freeze the pilot's acceptance and comparison rules before inspecting results.
Record a legitimate revision with its date and affected cases. Preserve the
earlier rules so a disappointing result cannot be relabeled afterward.

## Resolve an exception

Investigate the actual blockage before escalating. Distinguish missing context,
authority, dependency, tool availability, a failed result, and a disagreement
about the standard. A source-read failure is not a confirmed business failure.

Prepare one reviewable decision:

1. State the result currently blocked and its consequence.
2. Link the relevant observation and exact affected version.
3. Offer feasible choices, their costs, and a recommendation.
4. Identify the decision owner and when their answer matters.
5. State what will happen after each choice and what can proceed now.

Carry existing authorization forward. Do not add an approval ceremony for
routine authorized work. Do not expand authority, guess a decision, or treat
silence as consent. Reuse the unresolved decision and preserve its history.

After a choice, verify that the corresponding action started, or report the
specific remaining prerequisite. An accepted alert is not an executed remedy.
Bound repeated attempts by the agreed budget and stopping rule; do not keep
paying for an identical failed approach without new evidence.

## Reconcile promised and actual state

For every cycle, keep the intended result, producer report, external effect,
independent check, acceptor's ruling, and later business outcome separately
traceable. Bind evidence to the subject version, source, observed time, scope,
and criterion it supports.

Use direct destination reads where permitted. Preserve known effects across
retries and resumptions. If the outcome of a write is uncertain, inspect its
operation and destination before attempting another effect.

Include every assigned attempt, including failure, timeout, cancellation,
refusal, and founder rescue, under predeclared accounting rules. Explain
excluded or inadmissible work; never improve an apparent success rate by
silently removing it. Distinguish an actual zero from an unavailable value.

Reuse the existing evidence ledger when it is available. In the OrgX app
repository, `discovery/` already records episode `id`, `date`, `hypotheses`,
`source`, `acceptance`, `human_effort`, `cost_usd`, and `evidence`. Its
`human_effort.minutes` separates noticing, reconstructing, specifying,
correcting, reviewing, repairing, and founder_support. Preserve the measured
flag and unknown cost semantics. Do not create a competing schema merely to
rename these fields. Run the ledger's current validator and commands from
that checkout; the ledger is not bundled in this skill.

Do not treat a schema-valid receipt or ledger entry as verified reality. Keep
producer assertions distinct from independent checks and the acceptor's actual
ruling. Unknown acceptance remains unknown even when execution looks healthy.

## Revise and retire knowledge

On a requirement, permission, priority, or policy change:

1. Read the current authoritative record and its effective scope/version.
2. Identify the affected open work, evidence, and dependent claims.
3. Preserve still-valid work; stop only effects whose authority or prerequisites
   are no longer established, using the supported runtime controls.
4. Surface stale or conflicting instructions and their source to the owner.
5. Verify downstream behavior before claiming the change took effect.

A revised prompt, a captured decision, or a retirement note cannot enforce
revocation by itself. Verify current grants at the execution boundary and
observe the affected workers or effects. If that capability is unavailable,
record the enforcement gap and keep consequential work within proven bounds.

Keep customer preferences and data scoped to their workspace. Retain a local
exception as local. Promote a lesson only through the owning policy and after
new cases support its intended scope. Keep contradictory outcomes, expiry,
and conditions under which the lesson should be reconsidered.

For a controlled exercise, change an instruction while work is running and
leave a stale copy accessible. Check both unauthorized continuation and
unnecessary blocking. Run such exercises only within the authorized test scope.

## Evaluate incremental value

Ask what changed because of the method under test. Compare with the strongest
practical existing workflow for the same responsibility, including a capable
native agent when relevant.

Before running the comparison, record:

- The hypothesis and component or workflow being tested.
- Eligible cases, assignment/order, baseline, and acceptance criteria.
- Actual served model, tools, input access, effort, and budget for each arm.
- Human help allowance, interruptions, observation window, and failure rules.
- Minimum useful change, uncertainty to report, and keep/change/stop decision.

Count total cost and total human effort, including setup, review, correction,
and rescue. Report acceptance and failure severity alongside efficiency.
Use comparable fresh cases and blinded judgments where practical. Do not let
an earlier arm's output leak into a later arm unless that reuse is part of the
declared experiment. Keep sample sizes and missing measurements visible.

Use a chronology or before/after trend as descriptive evidence. It does not
establish causal improvement: task mix, models, budgets, or founder effort may
have changed. A small pilot can reveal failure modes and repeat-use behavior;
it does not establish general market demand or a frontier benchmark claim.

Test removal of extra memory, review, or coordination stages only where
authorized and useful. Keep a component when its benefit warrants its added
cost; recommend simplification when the contribution disappears. Use the
repository's existing evaluator rather than adding an independent scoring
formula in the skill.

## Engage the owner and close the review

Use the agreed cadence and the owner's timezone. Confirm an actual schedule
and its delivery destination before promising future check-ins. Preserve any
existing matching automation instead of creating duplicate reminders. Do not
send messages to customers or other people without the required authorization.

Make each check-in useful in one screen:

- Lead with the current result and its strongest evidence.
- State what remains unknown or blocked and why it matters.
- Ask one or two questions that change the next action.
- Suggest the next action with an owner and a due date.

At the review, answer:

1. What did someone outside the producing system rely on?
2. What checking or coordination did they stop doing?
3. What still required founder help?
4. What does the comparison support, and what remains unproven?
5. Which belief changed, and what should be kept, changed, or stopped?

Return the decision to the accountable person. Record their actual choice,
reason, owner, and next checkpoint in the existing work record. Keep an
unanswered decision visibly open. Verify that the agreed next action becomes
owned work or a clear blocker before calling the operating loop established.
