import type { MouseEventHandler } from "react";

export const terminalSections = [
  {
    screen: "catalog",
    href: "/catalog",
    label: "Catalog",
    description: "Requisition equipment for your next assignment.",
  },
  {
    screen: "lore",
    href: "/lore",
    label: "Internal Files",
    description: "Consult project logs and transmissions.",
  },
] as const;

export function TerminalTabs({
  current,
  onNavigate,
}: {
  current: (typeof terminalSections)[number]["screen"];
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <nav className='terminal-tabs' aria-label='Terminal sections'>
      {terminalSections.map(({ screen, href, label }) => (
        <a
          key={screen}
          href={href}
          onClick={onNavigate}
          aria-current={current === screen ? "page" : undefined}
        >
          <span className='terminal-tab-label'>
            <span className='terminal-tab-bracket' aria-hidden='true'>
              [
            </span>
            {label}
            <span className='terminal-tab-bracket' aria-hidden='true'>
              ]
            </span>
          </span>
        </a>
      ))}
    </nav>
  );
}
