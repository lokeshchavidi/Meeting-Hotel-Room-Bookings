export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="loading-orb" aria-hidden="true" />
      <p>{label}</p>
    </div>
  )
}
