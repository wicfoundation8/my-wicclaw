import type { AvatarState, WicStatus } from '../App'

interface StatusOverlayProps {
  status: WicStatus
  connected: boolean
  avatarState: AvatarState
}

const STATE_LABELS: Record<AvatarState, string> = {
  idle: 'STANDBY',
  thinking: 'PROCESSING...',
  speaking: 'TRANSMITTING',
  alert: '⚠ THREAT DETECTED'
}

const STATE_COLORS: Record<AvatarState, string> = {
  idle: '#00ff88',
  thinking: '#ffcc00',
  speaking: '#00ccff',
  alert: '#ff4444'
}

export default function StatusOverlay({ status, connected, avatarState }: StatusOverlayProps): JSX.Element {
  const stateColor = STATE_COLORS[avatarState]

  return (
    <div className="status-overlay">
      {/* State badge */}
      <div className="state-badge" style={{ color: stateColor, borderColor: stateColor }}>
        <span className="state-dot" style={{ background: stateColor }} />
        {STATE_LABELS[avatarState]}
      </div>

      {/* WicChain data */}
      <div className="status-row">
        <span className="status-label">GAS</span>
        <span className="status-value">
          {status.gas ? `${status.gas} ${status.gasUnit ?? 'gwei'}` : '—'}
        </span>
      </div>

      <div className="status-row">
        <span className="status-label">TESTNET</span>
        <span className={`status-value ${status.testnet === 'OK' || status.testnet === 'ok' ? 'ok' : 'warn'}`}>
          {status.testnet ?? '—'}
        </span>
      </div>

      {/* WebSocket connection indicator */}
      <div className="status-row ws-row">
        <span className={`ws-dot ${connected ? 'ws-connected' : 'ws-disconnected'}`} />
        <span className="status-label" style={{ fontSize: '9px', opacity: 0.5 }}>
          {connected ? 'BRIDGE LIVE' : 'NO BRIDGE'}
        </span>
        {status.lastUpdate && (
          <span className="last-update">{status.lastUpdate}</span>
        )}
      </div>
    </div>
  )
}
