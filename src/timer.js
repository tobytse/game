export function createTimer(expire, now = () => performance.now()) {
  let remaining = 5000
  let started = null
  return {
    reset(ms = 5000) { started = null; remaining = ms },
    resume() { if (started === null && remaining > 0) started = now() },
    pause() { if (started !== null) remaining = Math.max(0,remaining - (now() - started)); started = null; return remaining },
    tick() {
      if (started === null) return remaining
      const ms = Math.max(0,remaining - (now() - started))
      if (ms === 0) { started = null; remaining = 0; expire() }
      return ms
    },
  }
}
