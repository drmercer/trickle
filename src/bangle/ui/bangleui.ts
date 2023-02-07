export abstract class BangleUi {
  public log(msg: string): void {
    // This is overridden in some subclasses
    console.log(msg);
  }
}
