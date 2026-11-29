export class ScreenWakeLockController {
  private sentinel: WakeLockSentinel | null = null;
  private desired = false;
  private onChange: (active: boolean) => void;

  constructor(onChange: (active: boolean) => void) {
    this.onChange = onChange;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.desired) {
        void this.acquire();
      }
    });
  }

  get isSupported(): boolean {
    return 'wakeLock' in navigator;
  }

  get isActive(): boolean {
    return this.desired && this.sentinel !== null && !this.sentinel.released;
  }

  async toggle(): Promise<boolean> {
    if (this.desired) {
      await this.release();
      return false;
    }
    return this.acquire();
  }

  async acquire(): Promise<boolean> {
    if (!this.isSupported) return false;
    this.desired = true;
    try {
      this.sentinel = await navigator.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        if (!this.desired) {
          this.onChange(false);
        }
      });
      this.onChange(true);
      return true;
    } catch {
      this.desired = false;
      this.onChange(false);
      return false;
    }
  }

  async release(): Promise<void> {
    this.desired = false;
    if (this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // Ignore already released sentinel
      }
      this.sentinel = null;
    }
    this.onChange(false);
  }
}
