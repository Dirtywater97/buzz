import * as React from "react";

import type {
  Project,
  ProjectIssue,
  Repository,
} from "@/features/projects/hooks";
import { ProjectIssueDetail } from "@/features/projects/ui/ProjectIssuesPanel";
import type { UserProfileLookup } from "@/features/profile/lib/identity";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";

type ProjectIssueQuickViewSheetProps = {
  onOpenChange: (open: boolean) => void;
  onOpenFullIssue: (
    project: Project,
    repository: Repository,
    issue: ProjectIssue,
  ) => void;
  open: boolean;
  profiles?: UserProfileLookup;
  selection: {
    issue: ProjectIssue;
    project: Project;
    repository: Repository;
  } | null;
};

/**
 * Reads a board card's issue in an overlay so the board stays put underneath.
 * Navigating into the project is still available, but is now a deliberate
 * choice rather than the cost of opening a card.
 */
export function ProjectIssueQuickViewSheet({
  onOpenChange,
  onOpenFullIssue,
  open,
  profiles,
  selection,
}: ProjectIssueQuickViewSheetProps) {
  const lastIssueIdRef = React.useRef<string | null>(null);
  if (selection) lastIssueIdRef.current = selection.issue.id;

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        data-testid="projects-issue-quick-view"
        // Opened from state rather than a SheetTrigger, so Radix has no trigger
        // to restore focus to. Put it back on the card the user came from.
        onCloseAutoFocus={(event) => {
          // Read from the ref, not `selection` — the selection is already
          // cleared by the time this fires.
          const issueId = lastIssueIdRef.current;
          const card = issueId
            ? document.querySelector<HTMLElement>(
                `[data-testid="projects-issue-board-card-${CSS.escape(issueId)}"]`,
              )
            : null;
          if (card) {
            event.preventDefault();
            card.focus();
          }
        }}
        side="right"
      >
        {selection ? (
          <>
            <SheetHeader className="shrink-0 space-y-1 border-b border-border/60 px-4 py-3 pr-12 text-left">
              <SheetTitle className="text-sm font-semibold">
                {selection.issue.title}
              </SheetTitle>
              <SheetDescription className="text-xs">
                {selection.project.name}
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ProjectIssueDetail
                issue={selection.issue}
                profiles={profiles}
                project={selection.repository}
                stackMetaRail
              />
            </div>
            <div className="shrink-0 border-t border-border/60 px-4 py-2.5">
              <Button
                onClick={() => {
                  onOpenChange(false);
                  onOpenFullIssue(
                    selection.project,
                    selection.repository,
                    selection.issue,
                  );
                }}
                size="sm"
                type="button"
                variant="secondary"
              >
                Open in project
              </Button>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
