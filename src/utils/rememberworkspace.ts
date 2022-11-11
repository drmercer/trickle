const RememberedWorkspaceKey = "last-visited-workspace";

export function getRememberedWorkspace(): string | undefined {
  return localStorage.getItem(RememberedWorkspaceKey) || undefined;
}

export function rememberWorkspace(workspaceId: string) {
  localStorage.setItem(RememberedWorkspaceKey, workspaceId);
}
