import { Task } from "../../types/task";
import { emitter } from "../event/emitter";
import { TrickleModel } from "../model";
import { BangleUi } from "./bangleui";

type MenuUiEvents = {
  closemenu: () => void
}

export class MenuUi extends BangleUi {
  private emitter = emitter<MenuUiEvents>();
  public on = this.emitter.on;
  public off = this.emitter.off;

  constructor(private model: TrickleModel) {
    super();
  }

  private mainMenu: Menu = {
    '': {
      title: 'Trickle',
      back: () => this.closemenu(),
    },
    'Done with...': () => this.doneMenu(this.mainMenu),
    'All apps': () => Bangle.showLauncher(),
    'Reset': () => (Bangle as any).load(),
  };

  private doneMenu(backTo: Menu) {
    const tasks = this.model.getActiveTasks();
    const menu: Menu = {
      '': {
        title: 'Done with...',
        back: () => E.showMenu(backTo),
      },
    };
    tasks.forEach(t => {
      menu[t.text] = () => this.doneWith(t);
    })
    E.showMenu(menu);
  }

  private doneWith(t: Task) {
    E.showPrompt(`Done with "${t.text}"?`)
      .then(yesNo => {
        if (yesNo) {
          return this.model.beDoneWith(t._id)
            .then(() => E.showAlert(`Marked "${t.text}" done.`))
            .catch((err) => {
              console.log('Error marking activity done', err);
              return E.showAlert(`Failed. ${err}`);
            })
            .then(() => this.closemenu());
        } else {
          return this.closemenu();
        }
      })
  }

  private closemenu() {
    this.stop();
    this.emitter.dispatch('closemenu', []);
  }

  public start(): void {
    E.showMenu(this.mainMenu);
  }
  public stop(): void {
    E.showMenu();
  }

}
