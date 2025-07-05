import { emitter } from '../event/emitter';
import { BangleUi } from './bangleui';

require('Font7x11Numeric7Seg').add(Graphics);
require('Font8x12').add(Graphics);
const Layout = require('Layout');

type MainUiEvents = {
  openmenu: () => void;
};

export class MainUi extends BangleUi {
  public nextChangeAt: number | undefined;
  private drawTimeHandle?: ReturnType<typeof setTimeout>;
  private started: boolean = false;

  private emitter = emitter<MainUiEvents>();
  public on = this.emitter.on;
  public off = this.emitter.off;

  private layout = new Layout(
    {
      type: 'v',
      c: [
        {
          type: 'h',
          fillx: 1,
          c: [
            {
              type: 'txt',
              font: '7x11Numeric7Seg:2',
              label: '12:00',
              id: 't_time',
              pad: 8,
              width: 70,
            },
            {
              // spacer
              fillx: 1,
            },
            {
              type: 'txt',
              font: '7x11Numeric7Seg:2',
              label: '',
              id: 't_cdown',
              col: '#800',
              pad: 8,
              width: 70,
            },
          ],
        },
        {
          type: 'txt',
          font: '8x12:2',
          label: '', // empty while loading
          id: 't_task',
          filly: 1,
          fillx: 1,
          pad: 4,
          wrap: 1,
          col: '#09819f',
        },
        {
          type: 'txt',
          font: '4x6',
          label: 'Loading...',
          id: 't_log',
          pad: 4,
          fillx: 1,
        },
        {
          // padding at bottom for system errors
          height: 10,
          fillx: 1,
        },
      ],
    },
    {
      lazy: true,
    },
  );

  // Necessary to prevent esbuild from doing super(...arguments);
  public constructor() {
    super();
  }

  public log(msg: string): void {
    console.log(msg);
    this.layout.t_log.label = msg;
    if (this.started) {
      this.layout.render();
    }
  }

  public setTask(task: string) {
    if (this.layout.t_task.label !== task) {
      this.layout.t_task.label = task;
      if (this.started) {
        this.layout.render();
      }
    }
  }

  public setNextChangeAt(nextChangeAt: number | undefined) {
    this.nextChangeAt = nextChangeAt;
    this.drawTime(); // update time
  }

  private drawTime() {
    const d = new Date();
    const minutes = this.nextChangeAt
      ? Math.ceil((this.nextChangeAt - d.getTime()) / 60000)
      : 0;
    const countdown = minutes && minutes <= 120 ? String(minutes) : '';
    this.layout.t_time.label = require('locale').time(d, 1);
    this.layout.t_cdown.label = countdown;
    if (this.started) {
      this.layout.render();
    }
  }

  public start() {
    try {
      this.started = true;
      g.clear();
      const drawTimeEachMinute = () => {
        // redraw at top of next minute (called first in case drawTime() throws for some reason)
        this.drawTimeHandle = setTimeout(
          drawTimeEachMinute,
          60000 - (Date.now() % 60000),
        );
        this.drawTime();
      };
      drawTimeEachMinute();
      // this.layout.render(); -- not needed, called by drawTimeEachMinute()

      // interaction code
      const showMenu = () => {
        this.stop();
        this.emitter.dispatch('openmenu', []);
      };
      Bangle.setUI({
        mode: 'custom',
        btn: showMenu,
        // touch: showMenu,
        // TODO(someday) back: dispatch 'exit' event and stop self
      });
    } catch (err) {
      this.log('Failed to start MainUi ' + err);
    }
  }

  public stop() {
    this.started = false;
    this.drawTimeHandle && clearTimeout(this.drawTimeHandle);
    this.layout.forgetLazyState();
    g.clear();
  }
}
