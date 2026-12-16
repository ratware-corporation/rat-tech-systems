import { useEffect, useRef, type KeyboardEvent, type MouseEventHandler, type ReactNode } from "react";
import { employeeId } from "../EmployeePortal";
import { SystemReadout, type SystemUpdate } from "./SystemReadout";
import { terminalSections } from "./TerminalTabs";

const notices = [
  "If you remember a briefing that isn't in your file, report it.",
  "Return all issued equipment before access is suspended.",
  "The Primavera system may address you by a name you haven't used yet.",
  "If a sealed report appears in your directory, leave it where you found it.",
];

const sessionUpdates: SystemUpdate[] = [
  { message: "[PRIMAVERA / RECONCILING SESSION...]", status: "RECONCILING SESSION..." },
  { message: "[PRIMAVERA / SESSION ECHO RETAINED]", complete: true },
  { message: "[APEIRON / CHECKING RECALL...]", status: "CHECKING RECALL..." },
  { message: "[VASILY / MEMORY SIGNATURE ACCEPTED]", complete: true },
  { message: "[UNIT 07 / That name was mine.]" },
];

export function TerminalHome({
  brand,
  compact,
  focusOnEntry,
  onNavigate,
  visit,
}: {
  brand: ReactNode;
  compact: boolean;
  focusOnEntry: boolean;
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
  visit: number;
}) {
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focusOnEntry && !compact) {
      menu.current?.querySelector("a")?.focus({ preventScroll: true });
    }
  }, [focusOnEntry, compact]);

  function moveFocus(event: KeyboardEvent<HTMLElement>) {
    if (compact || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const direction = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    const links = event.currentTarget.querySelectorAll("a");
    const current = Array.from(links).findIndex((link) => link === event.target);
    if (current < 0) return;
    const next = current + direction;
    event.preventDefault();
    links[(next + links.length) % links.length]?.focus();
  }

  return (
    <main className='archive terminal-home screen-signal'>
      <header className='archive-masthead'>
        {brand}
        <p className='home-system-stamp' aria-hidden='true'>[ VASILY / LINK STABLE ]</p>
      </header>

      <div className='terminal-home-content'>
        <p className='archive-department terminal-session'>[ SESSION ACTIVE / CLEARANCE: STAFF ]</p>
        <h1 className='archive-title'>
          <span className='archive-title-label'>Welcome</span>
          <span className='sr-only'>Employee ID redacted</span>
          <span className='welcome-name' aria-hidden='true'>
            <span className='welcome-id-redacted'>[0x7F::#%?]</span>
            <span className='welcome-id-revealed'>[{employeeId}]</span>
          </span>
        </h1>

        <nav ref={menu} className='home-destinations' aria-label='Terminal destinations' onKeyDown={moveFocus}>
          {terminalSections.map(({ href, label, description }) => (
            <a key={href} className='home-destination' href={href} onClick={onNavigate}>
              <span className='home-destination-label'>
                <span aria-hidden='true'>&gt; </span>{label}
              </span>
              <span className='home-destination-description'>{description}</span>
            </a>
          ))}
        </nav>

        <aside className='terminal-notice' aria-labelledby='terminal-notice-title'>
          <h2 id='terminal-notice-title'>[ Internal Notice ]</h2>
          <p>{notices[visit % notices.length]}</p>
        </aside>
      </div>
      <SystemReadout updates={sessionUpdates} />
    </main>
  );
}
