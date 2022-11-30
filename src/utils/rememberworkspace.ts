const OldRememberedWorkspaceKey = "last-visited-workspace";
const RememberedWorkspacesKey = "known-workspaces";

export function getRememberedWorkspaces(): string[] {
  const workspaces = loadRememberedWorkspacesList();
  const old: string | undefined = localStorage.getItem(OldRememberedWorkspaceKey) || undefined;
  if (!old) {
    return workspaces;
  } else if (workspaces.includes(old)) {
    localStorage.removeItem(OldRememberedWorkspaceKey);
    return workspaces;
  } else {
    return workspaces.concat([old]);
  }
}

function loadRememberedWorkspacesList(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RememberedWorkspacesKey) || "");
  } catch {
    return [];
  }
}

export function rememberWorkspace(workspaceId: string) {
  const workspaces = getRememberedWorkspaces();
  if (!workspaces.includes(workspaceId)) {
    setRememberedWorkspaces(workspaces.concat([workspaceId]));
  }
}

function setRememberedWorkspaces(workspaceIds: string[]) {
  localStorage.setItem(RememberedWorkspacesKey, JSON.stringify(workspaceIds));
}
