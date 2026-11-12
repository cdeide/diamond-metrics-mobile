// Guest-only browsers never share account storage or mutate authentication cookies.
export function createAuthCoordination({ web, locks }) {
  const guestOnly = web && !locks
  let queue = Promise.resolve()
  return {
    guestOnly,
    requireAuthentication: () => {
      if (guestOnly)
        throw new Error(
          'Persistent browser sign-in needs HTTPS or localhost and a browser with Web Locks support.',
        )
    },
    coordinate: (action) => {
      if (web && locks) return locks.request('diamond-metrics-auth', action)
      const next = queue.catch(() => {}).then(action)
      queue = next
      return next
    },
  }
}
