import { TaskListApiResult } from "../../pages/api/task/list";
import { UrgentTask } from "../types/task";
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

export class TrickleModel {
  private url: string;

  private data: ModelData = {};
  private listeners: {
    update?: () => void
  } = {};

  constructor(private logger: Logger) {
    const grantKey = loadSettings().grantKey;

    if (!grantKey) {
      throw new Error("No grant key set!");
    }

    this.url = "https://trickle.danmercer.net/api/task/list?grant=" + grantKey;
    const bootTime = Date.now();
    const fakeUrgentAt = bootTime + 3 * 60000;
    setMock(this.url, JSON.stringify({
      current: {
        text: "Fake Task " + new Date().getSeconds(),
        _id: "1234",
      },
      scheduled: [
        {
          text: "Fake Urgent Task",
          urgentAt: fakeUrgentAt,
          _id: "56789",
        }
      ],
    }));
  }

  public on(event: 'update', listener: () => void) {
    this.listeners[event] = listener;
  }

  public start() {
    // load cached data
    try {
      const cached = require('Storage').read("trickle.cache.json");
      if (cached) {
        this.data = JSON.parse(cached);
        this.dispatch('update');
      }
    } catch (err) {
      console.log('Warning: failed to load cached data', err);
      this.logger.log('Warning: failed to load cached data');
    }
    // set up regular refresh
    const refresh = () => this.refresh();
    setInterval(refresh, 30000);
    NRF.on('connect', refresh); // Attempt to refresh when BT connects
    this.refresh();
  }

  public getData(): ModelData {
    return this.data;
  }

  private dispatch(event: 'update'): void {
    try {
      this.listeners.update?.();
    } catch (err) {
      console.log(`Caught error in '${event}' listener`, err);
    }
  }

  private refresh() {
    this.logger.log('Refreshing');
    http(this.url, { timeout: 10000 })
      .then(res => {
        return JSON.parse(res.resp);
      })
      .then((data) => {
        this.update(data);
      })
      .catch((err) => {
        console.log('Refresh/update failed', err);
        this.logger.log('Refresh/update failed: ' + err);
      })

  }

  /**
   * Data comes from /api/task/list endpt
   */
  private update(data: TaskListApiResult) {
    const nextUrgent: UrgentTask | undefined = data.scheduled?.[0];
    const newData: ModelData = {
      currentTaskText: data.current?.text,
      nextChange: nextUrgent && {
        at: nextUrgent.urgentAt,
        text: nextUrgent.text,
      },
    };
    if (JSON.stringify(this.data) !== JSON.stringify(newData)) {
      this.data = newData;
      try {
        require('Storage').write("trickle.cache.json", newData);
      } catch (err) {
        console.log('Warning: failed to save data to cache', err);
        this.logger.log('Warning: failed to save data to cache');
      }
      this.logger.log('Trickle data updated');
      this.dispatch('update');
    } else {
      this.logger.log('Trickle data refreshed but no update');
    }
  }
}
