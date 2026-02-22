# Trickle Extensions API

In Trickle's extension system, each extension has an iframe and uses `window.postMessage` to communicate with the main application. This document outlines the message formats for this communication.

## Actions (Messages from Extension to Trickle)

These are messages that your extension can send to the Trickle application.

### `init`

Sent when your extension page loads. This message registers your extension and its capabilities.

**`trickleAction`: `init`**

**Payload:**

An `ExtensionManifest` object with the following properties:

*   `title` (optional, string): The name of your extension.
*   `import` (optional, string): A human-readable label for a menu item. If present, this label will be shown in the "import" menu in Trickle. When the user clicks this menu item, the extension's iframe will be opened, allowing the extension to fire the `"trickleAction": "import"` action.
*   `addTasks` (optional, boolean): Set to `true` if your extension wants to add tasks at any time. If enabled, the user can configure a default project and priority for tasks added by this extension in the "Manage Extensions" settings.
*   `events` (optional, object): An object specifying which events your extension wants to subscribe to.
    *   `headTask` (boolean): Set to `true` if you want to receive updates when the user's active task changes.

**Example:**

```json
{
  "trickleAction": "init",
  "title": "My Awesome Extension",
  "import": "Import from my awesome extension",
  "addTasks": true,
  "events": {
    "headTask": true
  }
}
```

### `import`

Sent when your extension wants to add new tasks to Trickle through a user-initiated flow. This usually happens after the user clicks the extension's menu item in the "import" menu.

**`trickleAction`: `import`**

**Payload:**

An object containing a `tasks` property, which is an array of strings. Each string represents a task and can include Trickle shorthand (like `!urgent`).

**Example:**

```json
{
  "trickleAction": "import",
  "tasks": [
    "This is a new task !urgent",
    "This is another new task"
  ]
}
```

### `add`

Sent when your extension wants to add new tasks to Trickle at any time (e.g., in response to a background event). Your extension must enable this by setting `addTasks: true` in the `init` manifest.

Unlike `import`, tasks added via `add` use the default project and priority configured by the user in the extension settings. Trickle also automatically deduplicates tasks from the same extension by comparing the core task text.

**`trickleAction`: `add`**

**Payload:**

An object containing a `tasks` property, which is an array of strings. Each string represents a task and can include Trickle shorthand.

**Example:**

```json
{
  "trickleAction": "add",
  "tasks": [
    "Check on the thing !doable tomorrow",
    "Email the person"
  ]
}
```

## Events (Messages from Trickle to Extension)

These are messages that the Trickle application can send to your extension.

### `headTask`

Sent when the user's active task changes. Your extension must subscribe to this event using the `headTask` property in the `init` manifest.

**`trickleEvent`: `headTask`**

**Payload:**

An object containing the `newHeadTask` property, which is the new active `Task` object.

**Example:**

```json
{
  "trickleEvent": "headTask",
  "newHeadTask": {
    "_id": "task_12345",
    "text": "The current task the user is focused on",
    "creationTime": 1678886400000,
    "displayOrder": 0
  }
}
```
