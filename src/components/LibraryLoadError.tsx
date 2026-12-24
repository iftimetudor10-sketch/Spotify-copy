export function LibraryLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="library-error" role="alert">
      <p>Could not load the group library: {message}</p>
      <button className="button button-outline" onClick={onRetry}>Try again</button>
    </div>
  )
}
