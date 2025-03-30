import type { Logger } from '../log/logger';

export abstract class BangleUi implements Logger {
  public log(msg: string): void {
    // This is overridden in some subclasses
    console.log(msg);
  }

  public abstract start(): void;
  public abstract stop(): void;
}
