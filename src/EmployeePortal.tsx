import { useEffect, useRef, useState } from "react";
import { useIsPresent, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

export const employeeIntroKey = "ratware:employee-intro:v1";

export function needsEmployeeIntro() {
  try {
    return localStorage.getItem(employeeIntroKey) !== "seen";
  } catch {
    return true;
  }
}

const bootLines = [
  "Rat Tech firmware verified",
  "Rat Tech Systems index mounted",
  "Employee console online",
];
const employeeId = "RTS-47138";
const maskedPass = "••••••••";
const bootStart = 100;
const checkInterval = 610;
const checkDuration = 550;
const meterFillTime = 475;
const meterSegments = Array.from({ length: 20 }, (_, index) => index);
const loginAt =
  bootStart + (bootLines.length - 1) * checkInterval + checkDuration + 250;
const keystroke = 78;
const employeeTypingAt = loginAt + 400;
const passwordTypingAt = employeeTypingAt + employeeId.length * keystroke + 280;
const readyAt = passwordTypingAt + maskedPass.length * keystroke;

export function EmployeePortal({ compact, onEnter }: { compact: boolean; onEnter: () => void }) {
  const transitionDuration = compact ? 1.5 : 0.72;
  const reducedMotion = useReducedMotion();
  const present = useIsPresent();
  const [elapsed, setElapsed] = useState(0);
  const [granted, setGranted] = useState(false);
  const submitButton = useRef<HTMLButtonElement>(null);
  const splashLogo = useRef<HTMLCanvasElement>(null);
  const time = reducedMotion ? readyAt : elapsed;
  const ready = time >= readyAt;
  const cursorOnPassword = time >= passwordTypingAt;

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = splashLogo.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const logo = new Image();
    logo.onload = () => context.drawImage(logo, 0, 0, canvas.width, canvas.height);
    logo.src = "/images/ratlord-prime-logo.svg";
    return () => {
      logo.onload = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.min(readyAt, performance.now() - start);
      setElapsed(next);
      if (next >= readyAt) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  useEffect(() => {
    if (ready && document.activeElement === document.body)
      submitButton.current?.focus();
  }, [ready]);

  useEffect(() => {
    if (!granted) return;
    const timer = window.setTimeout(onEnter, 1000);
    return () => window.clearTimeout(timer);
  }, [granted, onEnter]);

  const typedEmployeeId = employeeId.slice(
    0,
    Math.max(0, Math.floor((time - employeeTypingAt) / keystroke)),
  );
  const password = maskedPass.slice(
    0,
    Math.max(0, Math.floor((time - passwordTypingAt) / keystroke)),
  );

  return (
    <m.main
      className='employee-portal screen-signal'
      aria-labelledby='employee-title'
      data-switching={!present && !reducedMotion || undefined}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0 } }
          : {
              opacity: [1, 1, 0],
              transition: {
                duration: transitionDuration,
                times: [0, 0.82, 1],
                ease: "linear",
              },
            }
      }
    >
      {!reducedMotion && (
        <>
          <div className='portal-splash' aria-hidden='true' style={{ animationDuration: `${transitionDuration}s` }}>
            <canvas ref={splashLogo} width='72' height='72' />
          </div>
          <div className='portal-sweep' aria-hidden='true' />
        </>
      )}
      <div className='employee-console'>
        <p className='archive-department'>Rat Tech Systems / Internal access</p>
        <h1 id='employee-title'>
          {time >= loginAt ? "Employee login" : "Terminal boot"}
        </h1>
        <ul className='boot-log' aria-hidden='true'>
          {bootLines.map((line, index) => {
            const checkTime = time - bootStart - index * checkInterval;
            const complete = checkTime >= checkDuration;
            const progress = Math.max(
              0,
              Math.min(1, checkTime / meterFillTime),
            );
            const filledSegments = Math.floor(progress * meterSegments.length);
            const percent = (filledSegments * 100) / meterSegments.length;
            return (
              <li key={line} data-visible={checkTime >= 0}>
                {complete ? (
                  <>
                    <span className='boot-marker' data-complete>
                      [ OK ]
                    </span>
                    <span>{line}</span>
                  </>
                ) : (
                  <span className='boot-progress'>
                    <span>[</span>
                    <span className='boot-progress-track'>
                      {meterSegments.map((segment) => (
                        <span
                          key={segment}
                          data-filled={segment < filledSegments || undefined}
                        />
                      ))}
                    </span>
                    <span>]</span>
                    <span className='boot-progress-percent'>{percent}%</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {!granted && (
          <p className='sr-only' role='status'>
            {ready
              ? "Employee sign-in ready."
              : "Starting the employee terminal."}
          </p>
        )}
        <div
          className='login-readout'
          data-visible={time >= loginAt}
          aria-hidden='true'
        >
          <div>
            <span>Employee ID</span>
            <span data-cursor={(!granted && !cursorOnPassword) || undefined}>
              {typedEmployeeId}
            </span>
          </div>
          <div>
            <span>Password</span>
            <span data-cursor={(!granted && cursorOnPassword) || undefined}>
              {password}
            </span>
          </div>
        </div>
        <div className='employee-actions'>
          {granted ? (
            <p className='employee-granted' role='status'>
              [ ACCESS GRANTED ]
            </p>
          ) : (
            <button
              ref={submitButton}
              className='primary-button portal-enter'
              type='button'
              disabled={!ready}
              onClick={() => setGranted(true)}
            >
              Enter portal
            </button>
          )}
        </div>
      </div>
    </m.main>
  );
}
