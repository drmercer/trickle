type NotificationI = (typeof window)['Notification'];

window.Notification = ((OrigNotification: NotificationI): NotificationI => {
  console.log('[Trickle] Intercepting notifications!');

  return class FakeNotification extends EventTarget implements Notification {
    static readonly permission = OrigNotification.permission;
    static readonly requestPermission = OrigNotification.requestPermission;

    #notifId: string = Math.random().toString(36).slice(2);

    constructor(
      readonly title: string,
      private options?: NotificationOptions | undefined,
    ) {
      super();
      window.postMessage({
        type: 'FakeNotification.init',
        id: this.#notifId,
        options: {
          title,
          ...options,
        },
      });
      this.addEventListener('show', (e) => this.onshow?.(e));
      this.addEventListener('click', (e) => this.onclick?.(e));
      this.addEventListener('close', (e) => this.onclose?.(e));
      this.addEventListener('error', (e) => this.onerror?.(e));
      // Dispatch show event, because that's how the stock Notification constructor works
      Promise.resolve().then(() => {
        this.dispatchEvent(new Event('show'));
      });
    }

    readonly body: string = this.options?.body ?? '';
    readonly data: any = this.options?.data;
    readonly dir: NotificationDirection = this.options?.dir ?? 'auto';
    readonly icon: string = this.options?.icon ?? '';
    readonly lang: string = this.options?.lang ?? '';
    readonly tag: string = this.options?.tag ?? '';

    public onclick: ((this: Notification, ev: Event) => any) | null = null;
    public onclose: ((this: Notification, ev: Event) => any) | null = null;
    public onerror: ((this: Notification, ev: Event) => any) | null = null;
    public onshow: ((this: Notification, ev: Event) => any) | null = null;

    close(): void {
      window.postMessage({
        type: 'FakeNotification.close',
        id: this.#notifId,
      });
    }

    addEventListener<K extends keyof NotificationEventMap>(
      type: K,
      listener: (this: Notification, ev: NotificationEventMap[K]) => any,
      options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ): void {
      super.addEventListener(type, listener, options);
    }

    removeEventListener<K extends keyof NotificationEventMap>(
      type: K,
      listener: (this: Notification, ev: NotificationEventMap[K]) => any,
      options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ): void {
      super.addEventListener(type, listener, options);
    }
  };
})(window.Notification);
