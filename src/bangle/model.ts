import type { BangleData } from "../pages/api/bangle";
import { headTaskAncestry } from "../fn/task/parent";
import { sortByUrgentAt } from "../fn/task/urgent";
import { uncompactTasksByProject } from "../types/compacttask";
import { ProjectId } from "../types/project";
import { isUrgent, Task, TaskId, UrgentTask } from "../types/task";
import { emitter } from "./event/emitter";
import { http, setMock } from "./httpmockv2";
import { Logger } from "./log/logger";
import { loadSettings } from "./settings";

export interface ModelData {
  currentTaskText?: string
  nextChange?: {
    text: string
    at: number
  }
}

function fakeResponse(bootTime: number): BangleData {
  return {
    "t": {
      "": [
        [
          "task1",
          "First task",
          1,
          0,
        ],
        [
          "task2",
          "Second task",
          2,
          0,
        ],
        [
          "urgent1",
          "Urgent task",
          0,
          bootTime + 60000,
        ],
        [
          "urgent2",
          "Urgent task 2",
          0,
          bootTime + 60000 * 2,
        ],
      ],
      "project1": [
        [
          "subtask1",
          "First subtask",
          1,
          0,
        ],
      ]
    },
    // TODO add fake projects
    "p": {}
  } as BangleData;
}

type TrickleModelEvents = {
  update: () => void
}

export class TrickleModel {
  private emitter = emitter<TrickleModelEvents>();
  public on = this.emitter.on;
  public off = this.emitter.off;

  private url: string;

  private tasks: Task[] = [];
  private refreshInterval: ReturnType<typeof setInterval> | undefined = undefined;

  constructor(private logger: Logger) {
    const apiKey = loadSettings().apiKey;

    this.url = "https://trickle.danmercer.net/api/bangle?ak=" + apiKey;

    // this check comes after because we have to initialize the URL either way
    if (!apiKey) {
      this.logger.log("No API key set!");
      return;
    }

    const bootTime = Date.now();
    const fakeRes = JSON.stringify(fakeResponse(bootTime));
    setMock(this.url, fakeRes);
    setMock(this.url + '&c=d:task1', fakeRes);
    setMock(this.url + '&c=d:subtask1', fakeRes);
  }

  public start() {
    // load cached data
    try {
      const cached = require('Storage').read("trickle.cache.json");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          this.tasks = parsed;
          this.emitter.dispatch('update', []);
        }
      }
    } catch (err) {
      console.log('Warning: failed to load cached data', err);
      this.logger.log('Warning: failed to load cached data');
    }
    try {
      // monitor connection status
      NRF.on('connect', () => this.onConnectionChanged());
      NRF.on('disconnect', () => this.onConnectionChanged());
      this.onConnectionChanged();
    } catch (err) {
      console.log('Failed to watch conn status', err);
      this.logger.log('Failed to watch conn status ' + err);
    }
  }

  private onConnectionChanged() {
    if (NRF.getSecurityStatus()?.connected) {
      // turn on regular refresh
      const refresh = () => this.refresh();
      this.refreshInterval && clearInterval(this.refreshInterval);
      this.refreshInterval = setInterval(refresh, 30000);
      this.refresh();
    } else {
      this.refreshInterval && clearInterval(this.refreshInterval);
      this.logger.log('BT disconnected');
    }
  }

  public getData(): ModelData {
    const now = Date.now();
    const urgentTasks = this.tasks.filter(isUrgent).sort(sortByUrgentAt);
    // display overdue urgent task, or current task if there is none
    // TODO clean this up to use the proper automatic-updates logic
    const current: Task | undefined = urgentTasks.filter(t => t.urgent.at <= now).pop() ?? this.getActiveTasks().pop();
    // display countdown until the next urgent task
    const nextUrgent: UrgentTask | undefined = urgentTasks.find(t => t.urgent.at > now);
    return {
      currentTaskText: current?.text,
      nextChange: nextUrgent && {
        at: nextUrgent.urgent.at,
        text: nextUrgent.text,
      },
    };
  }

  public getActiveTasks(): Task[] {
    const byId = (taskId: TaskId | null) => {
      return this.tasks.find(t => t._id === taskId)!
    }
    const byProject = (projectId: ProjectId | null) => {
      return this.tasks.filter(t => t.projectId === projectId);
    };
    return headTaskAncestry(
      byId,
      byProject,
      Date.now(),
    );
  }

  public beDoneWith(tid: TaskId): Promise<void> {
    return this.refresh('d:' + tid);
  }

  private refresh(commands?: string): Promise<void> {
    this.logger.log('Refreshing');
    const commandsParam = (commands ? '&c=' + commands : '');
    return http(this.url + commandsParam, { timeout: 10000 })
      .then(res => {
        console.log('Got Trickle data (unparsed)');
        try {
          return JSON.parse(res.resp);
        } catch (err) {
          console.log('Error parsing JSON - maybe mocked?', err);
          throw err;
        }
      })
      .then((data: BangleData) => {
        console.log('Got Trickle data (parsed)');
        this.update(data);
      })
      .catch((err) => {
        console.log('Refresh/update failed', err);
        this.logger.log('Refresh/update failed: ' + err);
      })
  }

  private update(data: BangleData) {
    // TODO parse projects
    const newTasks = uncompactTasksByProject(data.t);
    const json = JSON.stringify(newTasks);
    if (JSON.stringify(this.tasks) !== json) {
      this.tasks = newTasks;
      try {
        require('Storage').write("trickle.cache.json", json);
      } catch (err) {
        console.log('Warning: failed to save data to cache', err);
        this.logger.log('Warning: failed to save data to cache');
      }
      this.logger.log(`Trickle data updated (${newTasks.length})`);
      this.emitter.dispatch('update', []);
    } else {
      this.logger.log(`(${newTasks.length})`);
    }
  }
}
