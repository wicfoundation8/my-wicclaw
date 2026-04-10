import { useCallback, useState } from 'react'
import type { AvatarState, WicStatus } from '../App'

interface AvatarStateResult {
  avatarState: AvatarState
  status: WicStatus
  handleMessage: (raw: string) => void
}

/**
 * Parses incoming WebSocket messages and maps them to AvatarState + WicStatus.
 *
 * Expected message shapes:
 *   {type: "state", state: "idle"|"thinking"|"speaking"|"alert"}
 *   {type: "status", state: "...", gas: {...}, testnet: {...}}
 */
export function useAvatarState(): AvatarStateResult {
  const [avatarState, setAvatarState] = useState<AvatarState>('idle')
  const [status, setStatus] = useState<WicStatus>({})

  const handleMessage = useCallback((raw: string) => {
    try {
      const msg = JSON.parse(raw)
      const incoming = msg.state as AvatarState | undefined

      if (incoming && ['idle', 'thinking', 'speaking', 'alert'].includes(incoming)) {
        setAvatarState(incoming)
      }

      if (msg.type === 'status') {
        const gasPrice =
          msg.gas?.price ??
          msg.gas?.gasPrice ??
          msg.gas?.fast ??
          msg.gas?.standard ??
          '—'

        const testnetHealth =
          msg.testnet?.status ??
          msg.testnet?.health ??
          msg.testnet?.rpc_ok ??
          '—'

        setStatus({
          gas: String(gasPrice),
          gasUnit: 'gwei',
          testnet: String(testnetHealth),
          lastUpdate: new Date().toLocaleTimeString()
        })
      }
    } catch {
      // Non-JSON or malformed — ignore silently
    }
  }, [])

  return { avatarState, status, handleMessage }
}
