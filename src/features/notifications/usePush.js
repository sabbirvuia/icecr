import { useCallback, useEffect, useState } from 'react'
import { disablePush, enablePush, getPushStatus } from '@/lib/push'
import { useToast } from '@/components/ui'

/**
 * Push state for this device + the two actions.
 * status: null (checking) | unconfigured | unsupported | ios-install | denied | on | off
 */
export function usePush() {
  const toast = useToast()
  const [status, setStatus] = useState(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(() => getPushStatus().then(setStatus).catch(() => setStatus('unsupported')), [])
  useEffect(() => { refresh() }, [refresh])

  async function run(action, doneMessage) {
    setBusy(true)
    try {
      await action()
      toast.success(doneMessage)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
      refresh()
    }
  }

  return {
    status,
    busy,
    enable: () => run(enablePush, 'Push alerts are on for this device.'),
    disable: () => run(disablePush, 'Push alerts are off for this device.'),
  }
}
