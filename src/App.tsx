import { useEffect, useRef, useState, useCallback } from 'react'
import AvatarScene from './components/AvatarScene'
import StatusOverlay from './components/StatusOverlay'
import './styles.css'

export type AvatarState = 'idle' | 'thinking' | 'speaking' | 'alert'

export interface WicStatus {
  gas?: string
  gasUnit?: string
  testnet?: string
  lastUpdate?: string
}

const WS_URL = 'ws://localhost:8765'
const RECONNECT_DELAY_MS = 5000

export default function App(): JSX.Element {
  const [avatarState, setAvatarState] = useState<AvatarState>('idle')
  const [status, setStatus] = useState<WicStatus>({})
  const [connected, setConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return

    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string)

        if (msg.type === 'state' || msg.state) {
          const incoming = msg.state as AvatarState
          if (['idle', 'thinking', 'speaking', 'alert'].includes(incoming)) {
            setAvatarState(incoming)
          }
        }

        if (msg.type === 'status') {
          if (msg.state && ['idle', 'thinking', 'speaking', 'alert'].includes(msg.state)) {
            setAvatarState(msg.state as AvatarState)
          }
          setStatus({
            gas: msg.gas?.price ?? msg.gas?.gasPrice ?? '—',
            gasUnit: 'gwei',
            testnet: msg.testnet?.status ?? msg.testnet?.health ?? '—',
            lastUpdate: new Date().toLocaleTimeString()
          })
        }
      } catch {
        // non-JSON message — ignore
      }
    }

    ws.onclose = () => {
      setConnected(false)
      // Auto-reconnect
      reconnectTimer.current = setTimeout(() => connect(), RECONNECT_DELAY_MS)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [])

  useEffect(() => {
    connect()

    // Also listen for IPC state changes from Electron main process
    if (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).wicclaw) {
      const w = (window as unknown as { wicclaw: { onAvatarState: (cb: (s: string) => void) => void } }).wicclaw
      w.onAvatarState((state: string) => {
        if (['idle', 'thinking', 'speaking', 'alert'].includes(state)) {
          setAvatarState(state as AvatarState)
        }
      })
    }

    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return (
    <div className="app-root">
      <div className="drag-handle" />
      <AvatarScene state={avatarState} />
      <StatusOverlay status={status} connected={connected} avatarState={avatarState} />
    </div>
  )
}
