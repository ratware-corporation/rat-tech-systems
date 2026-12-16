import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { ChevronRight } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Drawer } from "../ui/Drawer";
import { SystemReadout, type SystemUpdate } from "../ui/SystemReadout";
import { TypewriterText, useTypewriterCount } from "../ui/TypewriterText";
import {
  loreFiles,
  type LoreEntry,
  type LoreFile,
  type LoreSection,
} from "./records";

const folders = [
  { id: "projects", label: "Project files" },
  { id: "general", label: "General files" },
] as const;

const researchUpdates: SystemUpdate[] = [
  {
    message: "[APEIRON / VERIFYING FILE INTEGRITY...]",
    status: "VERIFYING FILE INTEGRITY...",
  },
  { message: "[WERNER PLATE / RESONANCE LOG VERIFIED]", complete: true },
  {
    message: "[MOONLIGHT / ISOLATING FOREIGN FRAGMENT...]",
    status: "ISOLATING FOREIGN FRAGMENT...",
  },
  { message: "[MOONLIGHT / PURGE FAILED / FRAGMENT STILL PRESENT]" },
  { message: "[SOURCE UNKNOWN / I remember being here before.]" },
  { message: "[RESEARCH DIRECTORY / WRITE ACCESS REVOKED]", complete: true },
  { message: "[SOURCE UNKNOWN / You're not who you say you are.]" },
];

function LoreEntries({ entries }: { entries: LoreEntry[] }) {
  const { sections, length } = useMemo(() => {
    let offset = 0;
    const sections = entries.map(({ label, body }) => ({
      label,
      paragraphs: body.split(/\n\s*\n/).map((paragraph) =>
        paragraph.split(/\*([^*]+)\*/).map((part, index) => {
          const characters = Array.from(part);
          const start = offset;
          offset += characters.length;
          return { characters, italic: index % 2 === 1, start };
        }),
      ),
    }));
    return { sections, length: offset };
  }, [entries]);
  const count = useTypewriterCount(length, 1150, 8);

  return sections.map(({ label, paragraphs }) => (
    <section className='lore-entry' key={label}>
      <h4>{label}</h4>
      {paragraphs.map((parts, index) => (
        <p key={index}>
          <span className='sr-only'>
            {parts.map(({ characters }) => characters.join("")).join("")}
          </span>
          <span aria-hidden='true'>
            {parts.map(({ characters, italic, start }, partIndex) => {
              const visible = Math.min(
                characters.length,
                Math.max(0, count - start),
              );
              const cursor = count >= start && visible < characters.length;
              const Tag = italic ? "em" : "span";
              return (
                <Tag key={partIndex}>
                  <span
                    className='typewriter-current'
                    data-cursor={cursor || undefined}
                  >
                    {characters.slice(0, visible).join("")}
                  </span>
                  <span className='typewriter-pending'>
                    {characters.slice(visible).join("")}
                  </span>
                </Tag>
              );
            })}
          </span>
        </p>
      ))}
    </section>
  ));
}

function LoreDisclosure({
  section,
}: {
  section: Extract<LoreSection, { disclosure: true }>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className={
        section.fragment ? "lore-disclosure lore-fragment" : "lore-disclosure"
      }
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <ChevronRight size={13} aria-hidden='true' />
        {section.fragment ? (
          <>
            <span className='lore-fragment-label' data-glitch={section.label}>
              {section.label}
            </span>
            <small className='lore-fragment-status'>[ PURGE FAILED ]</small>
          </>
        ) : (
          section.label
        )}
      </summary>
      {open && <LoreEntries entries={section.entries} />}
    </details>
  );
}

function AccessDenied() {
  return (
    <p className='lore-denied'>
      <strong>[ ACCESS DENIED ]</strong>
      <br />
      Employee clearance is insufficient.
    </p>
  );
}

function RecordSection({ section }: { section: LoreSection }) {
  if ("restricted" in section)
    return (
      <section className='lore-section'>
        <h3>{section.label}</h3>
        <AccessDenied />
      </section>
    );

  if ("disclosure" in section) return <LoreDisclosure section={section} />;

  return (
    <section className='lore-section'>
      {section.label && <h3>{section.label}</h3>}
      <LoreEntries entries={section.entries} />
    </section>
  );
}

function FileRecord({ file }: { file: LoreFile }) {
  return (
    <article className='lore-record'>
      <header className='lore-record-heading'>
        <p className='archive-department'>
          /{file.folder}/{file.filename}
        </p>
        <h2>
          <TypewriterText text={file.name} echo />
        </h2>
      </header>
      {file.sections ? (
        file.sections.map((section, index) => (
          <RecordSection key={index} section={section} />
        ))
      ) : (
        <AccessDenied />
      )}
    </article>
  );
}

export function LorePage({
  compact,
  focusOnEntry,
  onReturn,
  brand,
}: {
  compact: boolean;
  focusOnEntry: boolean;
  onReturn: MouseEventHandler<HTMLAnchorElement>;
  brand: ReactNode;
}) {
  const main = useRef<HTMLElement>(null);
  const directory = useRef<HTMLElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<LoreFile>();
  const [readerOpen, setReaderOpen] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Research Files — Rat Tech Systems";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (focusOnEntry) main.current?.focus({ preventScroll: true });
  }, [focusOnEntry]);

  const handleNavigation = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const rows = Array.from(
      directory.current?.querySelectorAll<HTMLButtonElement>(
        ".lore-folder[open] .lore-file",
      ) ?? [],
    );
    const selectedIndex = rows.findIndex(
      (row) => row.dataset.filename === selected?.filename,
    );
    const inReader = reader.current?.contains(target);

    if (inReader) {
      if (event.key === "ArrowLeft") {
        const row = rows[selectedIndex] ?? rows[0];
        if (!row) return;
        event.preventDefault();
        row.focus();
      }
      return;
    }

    if (
      target !== main.current &&
      target !== document.body &&
      !directory.current?.contains(target)
    )
      return;

    const focusedIndex = rows.findIndex((row) => row === target);
    const current = focusedIndex >= 0 ? focusedIndex : selectedIndex;
    if (event.key === "ArrowRight") {
      if (!rows.length || !reader.current) return;
      event.preventDefault();
      if (focusedIndex >= 0 || !selected) {
        setSelected(
          loreFiles.find(
            (file) =>
              file.filename === rows[Math.max(0, current)].dataset.filename,
          ),
        );
      }
      reader.current.focus({ preventScroll: true });
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!rows.length) return;
      const next =
        event.key === "ArrowDown"
          ? Math.min(current + 1, rows.length - 1)
          : current < 0
            ? rows.length - 1
            : Math.max(current - 1, 0);
      event.preventDefault();
      setSelected(
        loreFiles.find((file) => file.filename === rows[next].dataset.filename),
      );
      rows[next].focus();
    }
  });

  useEffect(() => {
    if (compact) return;
    window.addEventListener("keydown", handleNavigation);
    return () => window.removeEventListener("keydown", handleNavigation);
  }, [compact]);

  useEffect(() => {
    if (reader.current) reader.current.scrollTop = 0;
  }, [selected]);

  return (
    <main
      className='archive lore-terminal screen-signal'
      ref={main}
      tabIndex={-1}
    >
      <div className='archive-corners' aria-hidden='true'>
        <span />
        <span />
        <span />
        <span />
      </div>
      <header className='archive-masthead'>
        <span className='brand'>{brand}</span>
        <a className='terminal-link' href='/' onClick={onReturn}>
          <span aria-hidden='true'>←</span> Return to distribution
        </a>
      </header>

      <div className='lore-heading'>
        <p className='archive-department'>RTS / Internal research</p>
        <h1>Research Files</h1>
        <p className='lore-prompt'>
          <TypewriterText text={"RTS:\\RESEARCH> Select a file to begin."} />
        </p>
      </div>

      <div className='lore-layout'>
        <nav
          ref={directory}
          className='lore-folders'
          aria-label='Research file directory'
        >
          {folders.map((folder) => (
            <details className='lore-folder' key={folder.id} open>
              <summary>
                <span className='lore-folder-marker' aria-hidden='true' />
                <span aria-hidden='true'>/{folder.id}/</span>
                <span className='sr-only'>{folder.label}</span>
              </summary>
              <ul>
                {loreFiles
                  .filter((file) => file.folder === folder.id)
                  .map((file) => (
                    <li key={file.filename}>
                      <button
                        className='lore-file'
                        type='button'
                        data-filename={file.filename}
                        aria-pressed={selected === file}
                        onClick={(event) => {
                          setSelected(file);
                          if (compact) {
                            event.currentTarget.focus({ preventScroll: true });
                            setReaderOpen(true);
                          }
                        }}
                      >
                        <span className='lore-file-branch' aria-hidden='true' />
                        <span>{file.filename}</span>
                        {!file.sections && <small>[ Locked ]</small>}
                      </button>
                    </li>
                  ))}
              </ul>
            </details>
          ))}
        </nav>

        {!compact && (
          <section className='lore-reader' aria-label='Research file reader'>
            <div
              className='lore-reader-scroll'
              ref={reader}
              role='group'
              aria-label='File contents'
              tabIndex={0}
            >
              {selected ? (
                <FileRecord key={selected.filename} file={selected} />
              ) : (
                <p className='lore-idle'>No file open.</p>
              )}
            </div>
          </section>
        )}
      </div>

      <SystemReadout updates={researchUpdates} />
      <AnimatePresence>
        {compact && readerOpen && selected && (
          <Drawer
            key='lore-reader'
            title='Research file'
            fullWidth
            onClose={() => setReaderOpen(false)}
          >
            <FileRecord key={selected.filename} file={selected} />
          </Drawer>
        )}
      </AnimatePresence>
    </main>
  );
}
