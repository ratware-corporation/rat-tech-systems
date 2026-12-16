const rasterId = "terminal-raster";

export function ScreenRaster() {
  return (
    <div className='screen-raster-clock' aria-hidden='true'>
      <div id={rasterId} className='screen-raster' popover='manual' />
    </div>
  );
}

export function openScreenDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  dialog.showModal();

  // Place the same non-interactive overlay above the newest native dialog.
  // Its animation lives on the parent and keeps running while it is reordered.
  const raster = dialog.ownerDocument.getElementById(rasterId);
  if (typeof raster?.showPopover !== "function") return;
  if (raster.matches(":popover-open")) raster.hidePopover();
  raster.showPopover();
}
