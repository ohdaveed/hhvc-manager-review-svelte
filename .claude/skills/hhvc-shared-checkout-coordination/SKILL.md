---
name: hhvc-shared-checkout-coordination
description: "Safely coordinate work across multiple concurrent sessions in a shared git checkout: detect activity, diagnose collisions, choose non-disruptive operations, and communicate intent. Use this skill when multiple sessions share a checkout, a branch or HEAD moved unexpectedly, you need to move a branch or HEAD, or you're about to run a destructive operation (reset, checkout, clean, force push, branch deletion) while peers may be active."
trigger: "Use this skill when multiple sessions share a checkout, a branch or HEAD moved unexpectedly, you need to move a branch or HEAD, or you're about to run a destructive operation (reset, checkout, clean, force push, branch deletion) while peers may be active."
author: arrizon.david
source_sessions:
  - arrizon.david_arrizon.david's Organization_default_c4abe091-761a-45a0-93f8-0e6295766e4a
  - arrizon.david_arrizon.david's Organization_default_acd2a71a-79ac-46df-9176-9d9b399e830a
  - arrizon.david_arrizon.david's Organization_default_6a758eaf-4166-4b4c-ac89-ed89426edc77
  - arrizon.david_arrizon.david's Organization_default_5e5c87b5-b68c-4201-b4fd-aec6e80a7d75
  - arrizon.david_arrizon.david's Organization_default_e7a876c8-b35b-4593-ad3e-860f65882f7a
contributors:
  - arrizon.david
version: 2
created_by_agent: claude_code
created_at: 2026-08-30T23:48:51.265Z
updated_at: 2026-12-24T06:53:11.746Z
---

When multiple agents or developers work in the same checkout, silent collisions are the default. Operations that move branches, HEAD or the working tree can disrupt a peer's work without any warning. Use this workflow to detect concurrent activity, diagnose what happened, choose safe operations, and coordinate before destructive moves.

## When to use

- Multiple sessions are active in the same git checkout
- A branch or HEAD moved unexpectedly
- You need to move a branch ref or HEAD while others may be working
- You are about to run `git checkout`, `git reset`, `git clean`, `git branch -D`, `git branch -f` or `git push --force` in a shared tree
- You are about to run `gh pr merge --delete-branch` in a shared tree
- You need to isolate your work, or find out which worktrees are live and who owns them

## Workflow

### 1. Check who else is active

```bash
git worktree list   # each working tree and its branch
git status --short  # ?? marks untracked files, which may belong to peers
```

Do not commit, delete or clean untracked files unless they are yours.

### 2. Diagnose unexpected moves with reflog, not git status

`git status --short` can look clean after HEAD has moved. The reflog names the exact move and time:

```bash
git reflog -n 20        # recent HEAD moves in this worktree
git reflog -10 --all    # recent activity across all refs
```

The newest entry is at the top, so read bottom to top for chronological order. Look for `checkout: moving from X to Y`, `merge origin/main` and `commit: ...`.

### 3. Identify which session moved the ref

Reflog shows what happened, not who did it. Correlate it with:

```bash
git log -1 --format=%ai <branch>   # when was it last touched?
git log --oneline <branch> | head  # what is on it?
git worktree list                  # who is on that branch now?
```

Then message the other sessions to confirm intent before acting.

### 4. Measure divergence before deciding

```bash
git rev-list --left-right --count main...origin/main
# "1 2" = 1 commit only on local main, 2 only on origin/main
```

Both numbers matter. If local is 0 ahead / 2 behind, all of its commits are reachable from origin, so moving the ref loses no commits. If it is ahead, check where those commits also exist before discarding anything.

### 5. State what you own

When you take a branch, say so:

```text
Taking the shared checkout to docs/karl-field-map-refresh.
feat/prototype-to-real is live in ../wt-prototype and I'm still working in it.
Please leave that worktree and branch ref alone.
```

### 6. Message every active session before destructive operations

Before `git reset --hard`, `git clean -f`, `git branch -D` or `git push --force`:

1. Show the evidence: commits at risk, current state, who might be affected
2. Message the other sessions with the plan
3. Wait for replies. Allow reasonable time, and do not treat silence as confirmation
4. Act only after confirmation, or once you have verified for yourself that nothing is at risk

```text
I'm about to reset local main to origin/main.
Local main is 13fcd97 (the Transaction CMS audit).
That commit is also on docs/karl-transaction-compliance and on GitHub,
so nothing is at risk.
Does anyone have uncommitted work in the shared checkout?
```

### 7. Move refs with `git branch -f`, not `git checkout`

```bash
# SAFE: moves the ref only; HEAD and the working tree stay put
git branch -f main origin/main

# UNSAFE in a shared tree: moves HEAD and the working tree
git checkout main
```

Git refuses `git branch -f` on a branch that is checked out in any worktree. If that happens, coordinate with the session using it.

### 8. Expect `gh pr merge --delete-branch` to switch branches

After merging the PR, it also runs the equivalent of:

```bash
git checkout main
git branch -D feat/fix
```

In a shared tree, that moves everyone to `main`.

### 9. Use isolated worktrees for concurrent work

```bash
git worktree add ../wt-feature -b feat/feature origin/main
cd ../wt-feature
# work independently

git worktree remove ../wt-feature  # run from the main checkout when done
```

Each session gets its own branch, index and working tree. Before deleting or moving a worktree, run `git worktree list` and ask its owner.

## Gotchas

- **`git checkout` is unsafe in shared trees.** It moves both HEAD and the working tree.
- **`gh pr merge --delete-branch` parks you on `main` silently.**
- **Reflogs are per ref.** `git reflog main` shows only main's history. Branch reflogs are shared across worktrees, but each worktree has its own HEAD reflog, so use `--all` for the wider picture.
- **A branch can be checked out in only one worktree at a time.** If another worktree is on branch X, you cannot check out X in the shared tree.
- **`git clean` is destructive.** Untracked files survive most git operations but not this one. Never run it without confirming the files are yours.
- **Remote branch deletions are immediate.** `git push origin --delete` removes the ref at once and leaves peers' tracking refs stale. Run `git fetch --prune` afterwards.
- **Worktree entries persist.** Deleting a worktree directory without `git worktree remove` leaves a stale `.git/worktrees/` entry that can block work on that branch. `git worktree prune` clears it.
- **A process can outlive its directory.** If a dev server is running in a worktree whose directory is deleted, the process keeps running until it is stopped.
- **Squash merges never show "0 ahead" afterwards.** The squash commit is not the branch's commit. Use PR status or a code lookup, not commit counts, to decide whether work is unmerged.
- **Messages between sessions can fail or arrive out of order.** Verify state yourself with reflog.

## Example: diagnosing an unexpected move (from HHVC)

HEAD moved from `main` to `docs/karl-transaction-compliance` while divergence was being measured. Local `main` showed 1 ahead / 2 behind `origin/main`, when 0/0 was expected.

1. **Reflog:**

   ```text
   3b93a60 HEAD@{14:45:34}: merge origin/main
   13fcd97 HEAD@{14:45:13}: checkout: moving from main to docs/karl-transaction-compliance
   8fd1fdf HEAD@{14:35:15}: checkout: ci/fix-feature to main
   ```

   At 14:45:13 a session checked out `docs/karl-transaction-compliance`. At 14:45:34 it merged `origin/main` into it.

2. **Measure:** `git rev-list --left-right --count main...origin/main` returned `1 2`.
3. **Message the sessions:** confirm who moved it and that the move was intentional.
4. **Act safely after confirmation:**

   ```bash
   git branch -f main origin/main
   git fetch --prune
   ```
