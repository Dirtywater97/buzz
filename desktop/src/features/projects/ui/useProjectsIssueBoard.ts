import * as React from "react";

import type {
  Project,
  ProjectIssue,
  ProjectIssueListItem,
  Repository,
} from "@/features/projects/hooks";
import {
  type ProjectsIssueViewMode,
  readStoredIssueViewMode,
  writeStoredIssueViewMode,
} from "@/features/projects/lib/projectsViewHelpers";

export function useProjectsIssueBoard(issues: ProjectIssueListItem[]) {
  const [issueViewMode, setIssueViewMode] =
    React.useState<ProjectsIssueViewMode>(() => readStoredIssueViewMode());
  const [quickViewIssueKey, setQuickViewIssueKey] = React.useState<{
    issueId: string;
    repositoryId: string;
  } | null>(null);

  const quickViewSelection = React.useMemo(
    () =>
      quickViewIssueKey === null
        ? null
        : (issues.find(
            ({ issue, repository }) =>
              issue.id === quickViewIssueKey.issueId &&
              repository.id === quickViewIssueKey.repositoryId,
          ) ?? null),
    [issues, quickViewIssueKey],
  );

  const handleIssueViewModeChange = React.useCallback(
    (nextViewMode: ProjectsIssueViewMode) => {
      setIssueViewMode(nextViewMode);
      writeStoredIssueViewMode(nextViewMode);
    },
    [],
  );

  const handleQuickViewIssue = React.useCallback(
    (_project: Project, repository: Repository, issue: ProjectIssue) => {
      setQuickViewIssueKey({
        issueId: issue.id,
        repositoryId: repository.id,
      });
    },
    [],
  );

  const handleQuickViewOpenChange = React.useCallback((open: boolean) => {
    if (!open) setQuickViewIssueKey(null);
  }, []);

  return {
    handleIssueViewModeChange,
    handleQuickViewIssue,
    handleQuickViewOpenChange,
    issueViewMode,
    quickViewSelection,
  };
}
