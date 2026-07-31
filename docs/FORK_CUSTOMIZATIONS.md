# Fork Customizations Ledger

This fork (`Dirtywater97/buzz`) carries changes that are not in `block/buzz`.
This file is the answer to the question that always comes up months later:
**"was this ours or theirs?"**

Every fork-only change gets a row. No row, no change.

## Remotes (note the inversion)

| Remote | URL | Meaning |
|---|---|---|
| `origin` | `https://github.com/block/buzz.git` | upstream — Block's repo |
| `fork` | `https://github.com/Dirtywater97/buzz.git` | ours |

There is no remote named `upstream`. Fetch from `origin`, push to `fork`.

## Working rules

1. **New files, not theirs.** Fork code lives in files only this fork has.
   Where a hook into Block's code is unavoidable, keep it to a 1-3 line call
   site. Conflicts only happen on lines two people both edited.
2. **One feature per branch.** When Block ships their own version of a feature,
   delete that branch and keep the rest.
3. **Merge from `origin` weekly.** Block averages ~200 commits/week; merge cost
   grows faster than commit count, so small-and-often is much cheaper than
   big-and-rare.
4. **Upstream everything upstreamable.** A change Block accepts is a change
   this fork stops maintaining permanently.
5. **Record it here.** Same commit as the change, not later.

## File churn — pick quiet files

90-day commit counts in `block/buzz`, measured 2026-07-27. Re-measure before
choosing where to put new code; these numbers age.

| File | Commits / 90d | Verdict |
|---|---|---|
| `desktop/src/shared/ui/markdown.tsx` | 59 | **hot** (2012 lines) — hook only, never host |
| `crates/buzz-cli/src/commands/repos.rs` | 3 | quiet |
| `desktop/src/shared/lib/linkPreview.ts` | 2 | quiet — good host |
| `desktop/src/features/projects/useCreateProject.ts` | 2 | quiet — good host |
| `mobile/lib/shared/relay/relay_socket.dart` | 4 | quiet — hook only |

## Changes

| # | Change | Branch | Files touched | Upstream status |
|---|---|---|---|---|
| 1 | Workflow runs can post to a channel other than the trigger channel | `fix/workflow-cross-channel-member` | `crates/buzz-relay/src/workflow_sink.rs`, `crates/buzz-workflow/src/executor.rs` | PR open against `block/buzz` |
| 2 | This ledger | `chore/fork-customizations-ledger` | `docs/FORK_CUSTOMIZATIONS.md` | fork-only, not for upstream |
| 3 | Client-side WebSocket ping/pong so half-open mobile sockets surface as disconnects | `fix/mobile-relay-stall-detection` | new `mobile/lib/shared/relay/relay_websocket_connector.dart` + test; 2 lines in `mobile/lib/shared/relay/relay_socket.dart` | [PR #3231](https://github.com/block/buzz/pull/3231) against `block/buzz`, from [issue #3224](https://github.com/block/buzz/issues/3224) |
| 4 | Desktop relay reports `connected` at AUTH instead of after subscription replay, and replay is guarded against superseded generations | `fix/desktop-relay-badge-replay` | new `desktop/src/shared/api/relayConnectSequence.ts` + 2 tests; `desktop/src/shared/api/relayClientSession.ts`, `desktop/src/features/onboarding/ui/ProfileStep.tsx` | not yet submitted — upstream candidate |
| 5 | Issues board (kanban) view for Projects — six columns, board/list/grid toggle, project filter | `feat/projects-issue-board` | 12 files under `desktop/src/features/projects/` + e2e spec; originally [PR #3375](https://github.com/block/buzz/pull/3375) by **jammin8**, withdrawn by its author — rebased onto current `main` by us | upstream candidate; jammin8 asked first ([comment](https://github.com/block/buzz/pull/3375#issuecomment-5122724079)), awaiting reply. Original authorship stays theirs |
| 6 | Windows canary installer buildable from our fork and from feature branches | `build/windows-canary-board` | 2 guard edits in `.github/workflows/windows-canary.yml` (job `if:`, and the require-main check now scoped to `block/buzz`) | **fork-only, never upstream** — Block's own guards are left intact for Block |
| 7 | Issues board fills the window, columns scroll internally, and cards preview in a sheet instead of navigating away | `build/windows-canary-board` | new `desktop/src/features/projects/ui/ProjectIssueQuickViewSheet.tsx`; `ProjectsIssuesBoard.tsx` (ours); layout branch in `desktop/src/features/projects/ui/ProjectsView.tsx` | upstream candidate, rides with #5 |

**Note on change 7 and the 1–3 line rule.** `ProjectsView.tsx` is Block's file
and this change exceeds the usual budget: the board needs to escape the shared
`max-w-6xl` reading-width cap and become a flex column so its columns can own
the vertical scroll. That is a layout property of the page container, so it
cannot live in our file. It is confined to one derived flag (`isBoardView`) plus
`cn()` calls on four existing wrappers — every non-board tab keeps Block's
original classes exactly. If upstream reworks that container, expect this to
conflict; the fix is to re-apply the same flag, not to re-derive the layout.

### Planned, not yet built

- Link-preview card for native Buzz issues in Desktop chat. Host in a new file;
  `linkPreview.ts` gets the registration line. Cards render from message text
  with no author check, so agent-posted references get cards for free.
- Bind a channel to a project. The relay already reads the `buzz-channel` tag
  and grants push access from it, so this is client-side only: a CLI flag plus
  a Desktop form field. Strong upstream candidate.
- Kanban board view (per-project and all-projects). Desktop-only; the
  cross-project fetch already exists.
