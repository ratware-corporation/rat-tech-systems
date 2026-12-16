import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { SignalRail } from "./SignalRail";

export type SystemUpdate = {
  message: string;
  complete?: boolean;
  status?: string;
  duration?: number;
};

const decodeSteps = 14;
const decodeStepMs = 90;
const readoutRestartMs = 3 * 60_000;
const decodeCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function scrambleText(text: string, seed: number) {
  return text.replace(
    /[a-z0-9]/gi,
    (character, offset) =>
      decodeCharacters[
        (character.charCodeAt(0) + offset * 13 + seed * 7) %
          decodeCharacters.length
      ],
  );
}

function DecodedUpdate({
  message,
  status,
}: {
  message: string;
  status?: string;
}) {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const decoding = !reducedMotion && step < decodeSteps;

  useEffect(() => {
    if (!decoding) return;
    const timer = window.setTimeout(() => setStep(step + 1), decodeStepMs);
    return () => window.clearTimeout(timer);
  }, [decoding, step]);

  const revealEnd = Math.floor((message.length * step) / decodeSteps);
  const statusStart = status ? message.lastIndexOf(status) : -1;

  return (
    <p className='system-readout-current'>
      <span
        className='system-readout-clear'
        data-decoding={decoding || undefined}
      >
        {status && statusStart >= 0 ? (
          <>
            {message.slice(0, statusStart)}
            <span className='system-readout-status'>{status}</span>
            {message.slice(statusStart + status.length)}
          </>
        ) : (
          message
        )}
      </span>
      {decoding && (
        <span className='system-readout-scramble' aria-hidden='true'>
          {message.slice(0, revealEnd)}
          {scrambleText(message.slice(revealEnd), step)}
        </span>
      )}
    </p>
  );
}

export function SystemReadout({ updates }: { updates: readonly SystemUpdate[] }) {
  const [index, setIndex] = useState(0);
  const current = updates[index];
  const lastComplete = updates
    .slice(0, index)
    .reverse()
    .find((update) => update.complete);

  useEffect(() => {
    const lastUpdate = index === updates.length - 1;
    const delay = lastUpdate ? readoutRestartMs : (current.duration ?? 12_000);
    const timer = window.setTimeout(
      () => setIndex(lastUpdate ? 0 : index + 1),
      delay,
    );
    return () => window.clearTimeout(timer);
  }, [current.duration, index, updates.length]);

  return (
    <>
      <span className='system-readout-stream' aria-hidden='true'>
        {scrambleText(current.message, index + 3)}
      </span>
      <SignalRail signal={index} />
      <aside className='system-readout' aria-label='System updates'>
        {lastComplete && (
          <p className='system-readout-complete'>{lastComplete.message}</p>
        )}
        <DecodedUpdate
          key={current.message}
          message={current.message}
          status={current.status}
        />
      </aside>
    </>
  );
}
