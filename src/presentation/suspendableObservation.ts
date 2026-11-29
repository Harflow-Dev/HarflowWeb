import type { ObservationHandle } from '../model'

/**
 * One observation handle with an epoch and a gate-suspend flag.
 * Suspend cancels reads without marking disposed, so in-flight actions on the
 * owning session can still settle. Dispose is real teardown.
 */
export class SuspendableObservation {
  private epoch = 0
  private handle: ObservationHandle | null = null
  private suspended = false
  private disposed = false

  get generation(): number {
    return this.epoch
  }

  get isDisposed(): boolean {
    return this.disposed
  }

  get isSuspended(): boolean {
    return this.suspended
  }

  /** Clear disposed/suspended before a full start(). */
  reopen(): void {
    this.disposed = false
    this.suspended = false
  }

  /**
   * Cancel the current read and mark suspended.
   * Returns false when already disposed or suspended.
   */
  suspend(): boolean {
    if (this.disposed || this.suspended) return false
    this.suspended = true
    this.begin()
    return true
  }

  /**
   * Clear the suspended flag after a real suspend. Returns false when disposed
   * or not suspended — caller should start() instead (first boot / re-arm).
   * Does not open a new observation.
   */
  resume(): boolean {
    if (this.disposed || !this.suspended) return false
    this.suspended = false
    return true
  }

  dispose(): void {
    this.disposed = true
    this.suspended = false
    this.begin()
  }

  /** Bump the epoch, cancel any handle, and return the new generation. */
  begin(): number {
    this.epoch += 1
    this.handle?.cancel()
    this.handle = null
    return this.epoch
  }

  /** Replace the live handle for the current generation. */
  attach(handle: ObservationHandle, gen?: number): void {
    // Stale generation (disposed or restarted meanwhile): drop the handle.
    if (gen !== undefined && !this.accepts(gen)) {
      handle.cancel()
      return
    }
    this.handle?.cancel()
    this.handle = handle
  }

  accepts(gen: number): boolean {
    return !this.disposed && gen === this.epoch
  }
}
