import { useEffect, useId, useRef, type ReactNode } from "react";
import { useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { X } from "lucide-react";

export function Drawer({
  title,
  onClose,
  children,
  fullWidth = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  fullWidth?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const present = useIsPresent();
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <m.dialog
      ref={dialog}
      className={fullWidth ? "drawer drawer-full" : "drawer"}
      aria-labelledby={titleId}
      data-leaving={!present || undefined}
      initial='parked'
      animate='deployed'
      exit='parked'
      variants={{
        parked: {
          x: "100%",
          opacity: 0,
          transition: { duration: 0.16, ease: "easeIn" },
        },
        deployed: {
          x: ["100%", "-1%", "0%"],
          opacity: 1,
          transition: { duration: 0.26, times: [0, 0.82, 1], ease: "easeOut" },
        },
      }}
      onAnimationComplete={(state) => {
        if (state === "parked" && !present) dialog.current?.close();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (present) onClose();
      }}
      onClick={(event) => {
        if (present && event.target === event.currentTarget) onClose();
      }}
    >
      <div className='drawer-body' inert={!present}>
        <header className='drawer-heading'>
          <h2 id={titleId}>{title}</h2>
          <button
            autoFocus
            className='square-button'
            onClick={onClose}
            aria-label='Close panel'
          >
            <X size={21} />
          </button>
        </header>
        {children}
        <div className='screen-raster dialog-raster' aria-hidden='true' />
      </div>
    </m.dialog>
  );
}
