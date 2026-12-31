---
name: orgx-memory
description: >-
  Read the facts and rules a person saved in OrgX from any of their AI tools,
  and save new ones that every connected tool reads. Use at the start of work,
  when picking up work another tool started, when the person states a fact or a
  rule that should hold next time, when they correct finished work, or when they
  say something must never happen.
---

# OrgX Memory

OrgX keeps one set of facts and rules for a workspace. Every AI tool the person
connects reads that same set. A fact is something each tool should know, such
as who buys the product. A rule is something each tool must follow, such as
"Never drop the customers table."

Some tools show the names below without `mcp__orgx__`.

## At the start of work

Call `mcp__orgx__orgx_get_workspace_context`. The answer holds the workspace
`id`, and a `memory` with `facts` and `rules`.

- Follow every rule that fits the work. A rule with `about` applies only to
  that client or subject.
- Use the facts instead of asking the person again. When you rely on a fact
  that is not `confirmed`, or that says `check_again`, tell them so.
- Memory never gives you permission to use a tool, change access or skip an
  approval.
- If OrgX is not connected, say so once and carry on with the work.

## Pick up work from another tool

Find the task or initiative with `mcp__orgx__orgx_search`, then read it with
`mcp__orgx__orgx_inspect` before you change anything. The answer shows its goal,
the decisions made so far, what blocks it and any proof of finished work, where
OrgX has them.

Carry on from there yourself. `mcp__orgx__orgx_start_agent_task` gives the task to
an OrgX agent instead, which can cost money. Call it only when the person asks for
that.

## Save a fact or a rule

When the person asks you to remember something, save it. When they only mention
or correct something, offer once and save only what they agree to. Use their own
words. Never save passwords, keys or tokens.

```text
mcp__orgx__orgx_update_work {
  "type": "workspace",
  "id": "<workspace id>",
  "fields": {
    "facts": [{ "key": "buyer", "text": "Owners of small bakeries." }],
    "rules": [{ "statement": "Always quote prices in euros.", "about": "Example Bakery" }]
  },
  "idempotency_key": "<a new key for this change>"
}
```

- A rule is one sentence of 8 to 240 characters. Add `about` only when it
  concerns one client or subject.
- A fact has a `key` and a `text` of up to 320 characters. The usual keys are
  `offer`, `buyer`, `proof` and `voice`, and you can use your own.
- A new fact stays unconfirmed until the person confirms it. OrgX never replaces
  a fact they confirmed.
- To drop one, send its `statement` or `key` again with `"remove": true`.

## Ask for a rule to be blocked

Some rules can also stop a coding tool from making the change. When the person
named a file or a command, send `stops` with the rule. When they named none,
leave `stops` out and do not ask for a file name: OrgX looks for the file in the
repositories they linked to it.

```text
mcp__orgx__orgx_update_work {
  "type": "workspace",
  "id": "<workspace id>",
  "fields": {
    "rules": [{
      "statement": "Nobody changes our prices without asking me.",
      "stops": { "files": ["pricing.json"], "commands": ["npm run prices"] }
    }]
  },
  "idempotency_key": "<a new key for this change>"
}
```

`stops` holds one or both of these lists, each with 1 to 12 entries of 3 to 120
characters:

- `files`: files or folders in the repository, such as `pricing.json` or
  `migrations/**`. Use this whenever a file holds what the rule protects, because
  it covers an edit, a shell command and a connector that would change the file.
- `commands`: plain text that the shell command or database statement would
  contain, at least two words each. List every way it is usually written.

A rule with `about` or `remove` cannot have `stops`.

**Nothing is blocked until the person approves it.** You can only ask. Read the
rule's `block.status` in the answer and tell the person what it means:

- `needs_you`: give them the link in the answer's `message`. Nothing is blocked
  until they approve it there.
- `on`: they approved it before, and it is in force. Say what it stops. Do not
  say that you switched it on. Only they can change it.
- `off`: they already chose not to block this. Do not ask again.
- `not_proposed`, or no `block`: the rule is saved, but nothing is blocked.

Never say that a rule is blocked or enforced unless its status is `on`, and tell
the person what an approved block covers:

- It stops Claude Code, Codex, Cursor and Gemini CLI on each computer where they
  ran `npx @useorgx/cli init`. Once a computer has the rule, it also holds
  offline. Other tools read the rule but are not stopped.
- Codex stops nothing until they approve OrgX's hooks there once, with
  `/hooks`.
- It also holds a pull request that changes one of those files, in a repository
  they linked to OrgX, until they allow it.
- It covers only the files and commands in the answer's `block.stops`. The same
  result reached through another file, or a command written another way, is not
  caught.

If the answer lists `still_blocking` after you drop a rule, the block is still
on. Give the person its link, because only they can turn it off.

## When a save is refused

Tell the person that nothing was saved, and why.

- If OrgX does not accept `stops` yet, send the rule again without it and with a
  new key. Say that the rule is saved but not blocked.
- Only the workspace's owner can save facts and rules.
- If you cannot tell whether a save worked, send the identical input again with
  the same `idempotency_key`.
