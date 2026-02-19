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
*   `events` (optional, object): An object specifying which events your extension wants to subscribe to.
    *   `headTask` (boolean): Set to `true` if you want to receive updates when the user's active task changes.

**Example:**

```json
{
  "trickleAction": "init",
  "title": "My Awesome Extension",
  "import": "Import from my awesome extension",
  "events": {
    "headTask": true
  }
}
```

### `import`

Sent when your extension wants to add new tasks to Trickle.

**`trickleAction`: `import`**

**Payload:**

An object containing a `tasks` property, which is an array of new task objects.

*   `tasks`: An array of objects, where each object represents a task. The `text` property is the only required field.

**Example:**

```json
{
  "trickleAction": "import",
  "tasks": [
    { "text": "This is a new task" },
    { "text": "This is another new task" }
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
