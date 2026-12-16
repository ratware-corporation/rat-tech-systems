export function ScreenCorners({ entering }: { entering: boolean }) {
  return (
    <div className='archive-corners' data-entering={entering || undefined} aria-hidden='true'>
      <span /><span /><span /><span />
    </div>
  );
}
