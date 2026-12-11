---
name: Hand Over a Responsibility
version: "1.1.0"
description: |
  Discover, establish, run, and review an ongoing responsibility in OrgX.
  Use when a person delegates recurring work, starts a customer pilot, resumes
  an operating agreement, or asks whether to keep, change, or stop a method.
  Connect owner, authority, schedule, acceptance evidence, human attention,
  and a credible comparison. Preserve unknowns and existing authorization.
---

# Hand Over a Responsibility

Make the responsibility observable: what the person can stop doing, who
accepts the result, and what happens when the work needs their judgment.
Use the existing operating process, work records, and receipts. Keep customer
data in the authorized workspace; this distributed skill contains no private
buyer records, credentials, or founder-specific instructions.

For a customer pilot, recurring review, disputed outcome, or changed rule,
read [the operating loop](references/operating-loop.md). It supplies the six
practices and the evidence needed for a keep/change/stop recommendation.

## 1. Discover the responsibility from actual work

Call `mcp__orgx__orgx_get_workspace_context`. Inspect the relevant existing
initiative with `mcp__orgx__orgx_inspect` and search its scope before creating
new work. Reuse matching responsibilities, tasks, and plan sessions.

Read these workspace fields:

- `responsibilities`: existing agreements and their current state.
- `capability_report`: connected systems, authorized effects, current health,
  unattended availability, and verification limits.
- `quality_bars`: the applicable criteria and their calibration state.

Recover a recent real instance: trigger, accountable owner, acceptor, output,
source of truth, costly failure, and the checking the person currently does.
Distinguish observed behavior from a proposed workflow. A missing or truncated
readout does not establish that no work happened.

Ask at most two focused questions at a time. Ask only for missing information
that changes correctness, authority, or the choice of work. Continue useful
authorized preparation while awaiting answers; do not invent a participant,
customer commitment, acceptance decision, or commercial result.

## 2. Establish one readable operating agreement

Draft from the user's request and existing decisions:

- Result, accountable owner, designated acceptor, and observable criteria.
- Trigger or cadence, next due time, and who handles an exception.
- Source where execution and acceptance will be observed.
- Authorized actions, material limits, spend budget, and human attention budget.
- A review date, the belief being tested, and the result that would change or
  stop the approach. Label proposed limits and thresholds as proposals.

Use `mcp__orgx__orgx_start_plan` for a new planning session. Read existing
plans with `mcp__orgx__orgx_read_plan` before updating them. Save the agreement
with `mcp__orgx__orgx_save_plan`, including the responsibility preview when
supported. Show the readable agreement and material missing clauses returned
by the server, rather than raw JSON.

Every write requires a stable `idempotency_key`. Plan saves and completion
also require the latest `expected_version`. Retry identical uncertain writes
with the same key; inspect conflicts before changing anything. A new intended
change gets a new key. Respect a denial without trying another write path.

Existing user authorization carries forward. When the agreement is within
that authorization and its required clauses are established, finish planning
with `mcp__orgx__orgx_complete_plan` carrying the same responsibility and
attachments. Do not settle a human decision on their behalf.

## 3. Verify activation and the next action

Plan completion, responsibility confirmation, activation, a due cycle, a
started run, execution, and acceptance are separate facts. Read the returned
state and responsibility brief before describing any of them as complete.

If activation requires a person, show the returned `review_path` and explain
that exact remaining step. A proposed cadence is not an active schedule.
An active cadence is not evidence that a run occurred. Check the current
capability report, configured trigger, due state, and subsequent run evidence.
State any unavailable scheduling or unattended capability explicitly.

For each accepted action, leave an owner, trigger or due date, completion
evidence, and exception path. Treat an acknowledged inactivity notice as a
signal to resolve; it does not establish that remedial work started.

## 4. Execute, resolve exceptions, and record the result

Before an external effect, check current authority and the relevant source
versions. A stored approval or receipt does not by itself authorize a new
effect. Keep completed valid work when a dependency blocks another step.

When human judgment is necessary, prepare one decision with the blocked
result, evidence, choices, consequences, recommendation, and next action.
Reuse an existing unresolved decision instead of asking the same question
again. Continue independent work inside the established scope and budget.

Record attempted work using `mcp__orgx__orgx_submit_work_receipt`. Where the
server supports it, include `org.orgx.responsibility/v1` with the responsibility
id, the rules followed (`claimId@version`), and observed external effects.
Use the current receipt schema; validate effect categories and required fields
against it instead of treating prose examples as API payloads.

Record all attempts, failures, cancellations, founder help, review, correction,
and known cost. Preserve unavailable measurements as unknown. Receipt import
records producer claims; it does not establish independent verification,
customer acceptance, completion, or payment. Read those facts from their
authoritative records and link the exact delivered version.

## 5. Resume, learn, and make a review decision

Read the responsibility brief using `mcp__orgx__orgx_get_workspace_context`
with its `responsibility_id`; use the prior checkpoint as `since` when useful.
Expand material omissions before acting. Use current rules and decisions;
revalidate affected authority after a change or resumed run.

Keep a learned pattern separate from a confirmed rule. Test it on a new case
in the intended scope before recommending promotion. Ask the policy owner
to resolve conflicting authoritative instructions. A note withdrawing a rule
is not proof that workers or enforcement boundaries stopped using it.

At the agreed review, report what an outside person relied on, their total
attention, what still required founder help, the credible comparison, and the
belief that changed. Recommend keep, change, or stop, with evidence and one
next action. Preserve inconclusive results. The person owns the decision;
record their actual choice and translate it into owned work or an explicit
blocker. Do not substitute another planning document for that follow-through.

## Worked path: sales follow-ups, drafts only

Propose an agreement to draft useful replies to qualified leads within the
owner's chosen window. Name the mailbox or CRM as the standing source, the
owner as acceptor, the permitted preparation, and the gated send stage.

1. Read the lead and earlier messages within the authorized scope.
2. Draft in the workspace's own voice, using only supported facts. Leave a
   marked gap when an essential fact is unavailable.
3. Place the draft where the person sends from. This worked path authorizes
   preparation only; it does not send messages.
4. Record the draft effect and the human time needed to review or correct it.
5. Observe whether the owner uses, edits, or rejects the draft. A draft is not
   a sent message, a qualified conversation, or revenue.
6. At the review date, compare the declared outcome and attention burden with
   the existing workflow, then ask for the next concrete commitment.

The same operating loop applies to client delivery acceptance, engineering
release verification, and other bounded recurring responsibilities. Their
criteria, authority, and evidence must come from their own workspaces.
