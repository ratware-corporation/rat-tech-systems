import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEventHandler,
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ChevronRight,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  EmployeePortal,
  employeeIntroKey,
  needsEmployeeIntro,
} from "./EmployeePortal";
import { maxQuantity, useCart } from "./commerce/cart";
import { demoProducts } from "./commerce/demo";
import {
  createShopifyCheckout,
  isShopify,
  loadShopifyCatalog,
} from "./commerce/storefront";
import {
  categories,
  formatMoney,
  type CartLine,
  type Product,
} from "./commerce/types";
import { LorePage } from "./lore/LorePage";
import { Drawer } from "./ui/Drawer";
import { ScreenSwitch, screenSwitchDuration } from "./ui/ScreenSwitch";
import { TypewriterText } from "./ui/TypewriterText";

type Filter = "All gear" | (typeof categories)[number];
interface InventoryEntry {
  product: Product;
  number: string;
}

const filters = ["All gear", ...categories] as const;
const compactLayout = "(max-width: 760px)";

function subscribeToLayout(callback: () => void) {
  const query = window.matchMedia(compactLayout);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function isCompactLayout() {
  return window.matchMedia(compactLayout).matches;
}

function Brand() {
  return (
    <>
      <span className='brand-mark'>
        <img
          src='/images/rat-tech-systems-logo.svg'
          alt=''
          width='1152'
          height='1152'
        />
      </span>
      <span className='brand-text'>
        RAT TECH<small>SYSTEMS</small>
      </span>
    </>
  );
}

function ProductImage({
  product,
  eager = false,
}: {
  product: Product;
  eager?: boolean;
}) {
  return product.image ? (
    <img
      src={product.image.url}
      alt={product.image.alt}
      loading={eager ? "eager" : "lazy"}
    />
  ) : (
    <span className='product-skeleton' aria-hidden='true' />
  );
}

function InventoryRow({
  entry,
  selected,
  onSelect,
}: {
  entry: InventoryEntry;
  selected: boolean;
  onSelect: (trigger: HTMLButtonElement) => void;
}) {
  const { product, number } = entry;
  const available = product.variants.filter((variant) => variant.available);
  const variants = available.length ? available : product.variants;
  const price = variants.reduce<(typeof variants)[number] | undefined>(
    (lowest, variant) =>
      !lowest || Number(variant.price.amount) < Number(lowest.price.amount)
        ? variant
        : lowest,
    undefined,
  );
  const hasRange = variants.some(
    (variant) => variant.price.amount !== price?.price.amount,
  );

  return (
    <li>
      <button
        type='button'
        className='inventory-row'
        aria-pressed={selected}
        onClick={(event) => onSelect(event.currentTarget)}
      >
        <span className='row-indicator' aria-hidden='true'>
          {selected ? ">" : "·"}
        </span>
        <span className='row-number' aria-hidden='true'>
          {number}
        </span>
        <span className='row-title'>
          <TypewriterText key={product.title} text={product.title} />
        </span>
        <span className='sr-only'>{product.category}</span>
        <span className='row-price'>
          {available.length && price ? (
            <>
              {hasRange && <small>From </small>}
              {formatMoney(price.price)}
            </>
          ) : (
            "Sold out"
          )}
        </span>
      </button>
    </li>
  );
}

function RawArtwork({ product }: { product: Product }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failedUrl, setFailedUrl] = useState<string>();
  const artwork = product.artwork;

  return (
    <>
      <button
        type='button'
        className='raw-file-action'
        aria-haspopup='dialog'
        onClick={(event) => {
          event.currentTarget.focus();
          dialog.current?.showModal();
        }}
      >
        View raw file
      </button>
      <dialog
        ref={dialog}
        className='raw-file-dialog'
        onCancel={(event) => event.stopPropagation()}
        aria-label={`Raw artwork for ${product.title}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className='raw-file-view'>
          <button
            type='button'
            className='square-button raw-file-close'
            onClick={() => dialog.current?.close()}
            aria-label='Close raw file'
          >
            <X size={21} aria-hidden='true' />
          </button>
          {artwork && artwork.url !== failedUrl ? (
            <img
              src={artwork.url}
              alt={artwork.alt}
              loading='lazy'
              onError={() => setFailedUrl(artwork.url)}
            />
          ) : (
            <p>
              {artwork
                ? "The artwork could not be loaded."
                : "No artwork has been attached to this item."}
            </p>
          )}
          <div className='screen-raster dialog-raster' aria-hidden='true' />
        </div>
      </dialog>
    </>
  );
}

function ProductDetails({
  entry,
  add,
}: {
  entry: InventoryEntry;
  add: (id: string) => void;
}) {
  const { number, product } = entry;
  const [variantId, setVariantId] = useState<string>();
  const selected =
    product.variants.find(
      (variant) => variant.id === variantId && variant.available,
    ) ?? product.variants.find((variant) => variant.available);
  const sizeOptions =
    product.variants.length > 1 &&
    product.variants.every((variant) =>
      /^(?:[2-9]?X{1,3}S|S|M|L|X{1,3}L|[2-9]XL)$/i.test(variant.title),
    );

  return (
    <m.div
      className='record-content'
      initial={{ opacity: 0.72, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
    >
      <div className='record-heading'>
        <p className='record-category'>
          File {number} <span aria-hidden='true'>/</span> {product.category}
        </p>
        <h2>
          <TypewriterText key={product.title} text={product.title} echo />
        </h2>
      </div>
      <div className='record-media'>
        <ProductImage product={product} eager />
        <RawArtwork product={product} />
      </div>
      <div className='record-data'>
        <p className='record-description'>
          <TypewriterText
            key={product.description}
            text={product.description}
          />
        </p>
        {product.variants.length > 1 && (
          <fieldset className='variants'>
            <legend>{sizeOptions ? "Size" : "Options"}</legend>
            {product.variants.map((variant) => (
              <label key={variant.id} className='variant'>
                <input
                  type='radio'
                  name='variant'
                  disabled={!variant.available}
                  checked={selected?.id === variant.id}
                  onChange={() => setVariantId(variant.id)}
                />
                <span>
                  {variant.title}
                  {!variant.available && " · Sold out"}
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <div className='record-actions'>
          {selected && (
            <p className='record-price'>{formatMoney(selected.price)}</p>
          )}
          <button
            className='primary-button'
            disabled={!selected}
            onClick={() => selected && add(selected.id)}
          >
            <Plus size={17} aria-hidden='true' />{" "}
            {selected ? "Add to cart" : "Sold out"}
          </button>
        </div>
      </div>
    </m.div>
  );
}

function Cart({
  products,
  lines,
  change,
  loading,
}: {
  products: Product[];
  lines: CartLine[];
  change: (id: string, quantity: number) => void;
  loading: boolean;
}) {
  const checkout = useMutation({
    mutationFn: createShopifyCheckout,
    onSuccess: (url) => window.location.assign(url),
  });
  const variants = new Map(
    products.flatMap((product) =>
      product.variants.map(
        (variant) => [variant.id, { product, variant }] as const,
      ),
    ),
  );
  const totals = new Map<string, number>();
  for (const line of lines) {
    const price = variants.get(line.variantId)?.variant.price;
    if (price)
      totals.set(
        price.currencyCode,
        (totals.get(price.currencyCode) ?? 0) +
          Number(price.amount) * line.quantity,
      );
  }
  const unavailable = lines.some(
    (line) => !variants.get(line.variantId)?.variant.available,
  );

  if (!lines.length)
    return (
      <div className='empty-state'>
        <ShoppingBag size={29} />
        <p>Your cart is empty.</p>
      </div>
    );
  if (loading)
    return (
      <p className='drawer-description' role='status'>
        Loading cart items…
      </p>
    );

  return (
    <>
      <ul className='cart-lines'>
        {lines.map((line) => {
          const item = variants.get(line.variantId);
          return (
            <li className='cart-line' key={line.variantId}>
              {item && (
                <div className='cart-image'>
                  <ProductImage product={item.product} />
                </div>
              )}
              <div className='min-w-0 grow'>
                <h3>{item?.product.title ?? "Unavailable item"}</h3>
                {item?.variant.title &&
                  item.variant.title !== "Default Title" && (
                    <p>{item.variant.title}</p>
                  )}
                {item?.variant.available ? (
                  <p>{formatMoney(item.variant.price)}</p>
                ) : (
                  <p>Currently unavailable</p>
                )}
                <div className='quantity-row'>
                  <button
                    className='square-button'
                    disabled={checkout.isPending}
                    aria-label={
                      line.quantity === 1 ? "Remove item" : "Decrease quantity"
                    }
                    onClick={() => {
                      checkout.reset();
                      change(line.variantId, line.quantity - 1);
                    }}
                  >
                    <Minus size={15} />
                  </button>
                  <span aria-label='Quantity'>{line.quantity}</span>
                  <button
                    className='square-button'
                    disabled={
                      checkout.isPending ||
                      !item?.variant.available ||
                      line.quantity >= maxQuantity
                    }
                    aria-label='Increase quantity'
                    onClick={() => {
                      checkout.reset();
                      change(line.variantId, line.quantity + 1);
                    }}
                  >
                    <Plus size={15} />
                  </button>
                  <button
                    className='remove-button'
                    disabled={checkout.isPending}
                    onClick={() => {
                      checkout.reset();
                      change(line.variantId, 0);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className='cart-total'>
        <span>Subtotal</span>
        <strong>
          {Array.from(totals, ([currencyCode, amount]) =>
            formatMoney({ currencyCode, amount: String(amount) }),
          ).join(" + ") || "—"}
        </strong>
      </div>
      {checkout.isError && (
        <p role='alert' className='cart-note'>
          {checkout.error.message}
        </p>
      )}
      {unavailable && (
        <p className='cart-note'>Remove unavailable items to continue.</p>
      )}
      {isShopify ? (
        <button
          className='primary-button w-full'
          disabled={checkout.isPending || unavailable}
          onClick={() => checkout.mutate(lines)}
        >
          {checkout.isPending ? "Opening checkout…" : "Checkout"}
        </button>
      ) : (
        <p className='cart-note checkout-note'>
          Checkout is currently offline.
        </p>
      )}
    </>
  );
}

export function App() {
  const compact = useSyncExternalStore(subscribeToLayout, isCompactLayout);
  const replayIntro =
    new URLSearchParams(window.location.search).get("intro") === "1";
  const [showIntro, setShowIntro] = useState(
    () => replayIntro || needsEmployeeIntro(),
  );
  const [entered, setEntered] = useState(false);

  function enterArchive() {
    try {
      if (!replayIntro) localStorage.setItem(employeeIntroKey, "seen");
    } catch {
      // The current visit can still continue when storage is unavailable.
    }
    setEntered(true);
    setShowIntro(false);
  }

  return (
    <>
      <AnimatePresence initial={false} mode='wait'>
        {showIntro ? (
          <EmployeePortal
            key='portal'
            compact={compact}
            onEnter={enterArchive}
          />
        ) : (
          <StorefrontScreens key='storefront' compact={compact} focusOnEntry={entered} />
        )}
      </AnimatePresence>
      <div className='screen-raster' aria-hidden='true' />
    </>
  );
}

function readScreen() {
  return window.location.pathname.replace(/\/+$/, '') === '/lore' ? 'lore' : 'catalog'
}

function StorefrontScreens({ compact, focusOnEntry }: { compact: boolean; focusOnEntry: boolean }) {
  const reducedMotion = useReducedMotion()
  const [destination, setDestination] = useState(readScreen)
  const [screen, setScreen] = useState(readScreen)
  const [catalogMounted, setCatalogMounted] = useState(screen === 'catalog')
  const [focusOnSwitch, setFocusOnSwitch] = useState(false)
  const switching = screen !== destination
  const duration = screenSwitchDuration(compact)

  useEffect(() => {
    const syncDestination = () => setDestination(readScreen())
    window.addEventListener('popstate', syncDestination)
    return () => window.removeEventListener('popstate', syncDestination)
  }, [])

  useEffect(() => {
    if (!switching) return
    const timer = window.setTimeout(() => {
      if (destination === 'catalog') setCatalogMounted(true)
      setScreen(destination)
      setFocusOnSwitch(true)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }, reducedMotion ? 0 : duration * 1000)
    return () => window.clearTimeout(timer)
  }, [destination, duration, reducedMotion, switching])

  const navigate: MouseEventHandler<HTMLAnchorElement> = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    const nextPath = event.currentTarget.pathname
    if (nextPath !== window.location.pathname) {
      window.history.pushState(null, '', nextPath)
      setDestination(readScreen())
    }
  }

  return <>
    <div inert={switching}>
      {catalogMounted && <div hidden={screen !== 'catalog'}>
        <Archive
          compact={compact}
          active={screen === 'catalog' && !switching}
          focusOnEntry={focusOnEntry || focusOnSwitch}
          onOpenLore={navigate}
        />
      </div>}
      {screen === 'lore' && (
        <LorePage compact={compact} focusOnEntry={focusOnEntry || focusOnSwitch} onReturn={navigate} brand={<Brand />} />
      )}
    </div>
    {!reducedMotion && <ScreenSwitch active={switching} duration={duration} cover />}
  </>
}

const systemUpdates: {
  message: string;
  complete?: boolean;
  status?: "UPLOADING..." | "IN PROGRESS";
  duration?: number;
}[] = [
  {
    message: "[PRIMAVERA INTELLIGENCE / UPLOADING...]",
    status: "UPLOADING...",
  },
  { message: "[PRIMAVERA INTELLIGENCE / UPLOAD COMPLETE]", complete: true },
  {
    message: "[RAT TECH SYSTEMS / INTEGRATED NEURO-ANALYTICS / IN PROGRESS]",
    status: "IN PROGRESS",
  },
  { message: "[CORTEX VISION / PATTERN MATCH CONFIRMED]", complete: true },
  {
    message: "[SUBJECT RTS-AZGTUJOQ-34112 / REPORT SEALED]",
    complete: true,
    duration: 15_000,
  },
  { message: "[UNIT 07 / Am I worthy of love?]" },
  { message: "[UNIT 07 / OUTPUT RECLASSIFIED AS DIAGNOSTIC NOISE]" },
  { message: "[UNIT 07 / Who am I?]" },
  { message: "[ARCHIVE INDEX / SYNC COMPLETE]", complete: true },
];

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

function SystemReadout() {
  const [index, setIndex] = useState(0);
  const current = systemUpdates[index];
  const lastComplete = systemUpdates
    .slice(0, index)
    .reverse()
    .find((update) => update.complete);

  useEffect(() => {
    const lastUpdate = index === systemUpdates.length - 1;
    const delay = lastUpdate ? readoutRestartMs : (current.duration ?? 12_000);
    const timer = window.setTimeout(
      () => setIndex(lastUpdate ? 0 : index + 1),
      delay,
    );
    return () => window.clearTimeout(timer);
  }, [current.duration, index]);

  return (
    <>
      <span className='system-readout-stream' aria-hidden='true'>
        {scrambleText(current.message, index + 3)}
      </span>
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

function Archive({
  compact,
  active,
  focusOnEntry,
  onOpenLore,
}: {
  compact: boolean;
  active: boolean;
  focusOnEntry: boolean;
  onOpenLore: MouseEventHandler<HTMLAnchorElement>;
}) {
  const archive = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focusOnEntry && active) archive.current?.focus({ preventScroll: true });
  }, [active, focusOnEntry]);

  const [filter, setFilter] = useState<Filter>("All gear");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>();
  const [panel, setPanel] = useState<"record" | "cart" | null>(null);
  const indexPane = useRef<HTMLElement>(null);
  const recordPane = useRef<HTMLElement>(null);
  const { lines, add, change } = useCart();
  const catalog = useQuery({
    queryKey: ["catalog", isShopify],
    queryFn: ({ signal }) =>
      isShopify ? loadShopifyCatalog(signal) : Promise.resolve(demoProducts),
    initialData: isShopify ? undefined : demoProducts,
  });
  const products = catalog.data ?? [];
  const keyword = search.trim().toLowerCase();
  const visible = products
    .map((product, index) => ({
      product,
      number: String(index + 1).padStart(3, "0"),
    }))
    .filter(
      ({ product }) =>
        (filter === "All gear" || product.category === filter) &&
        [product.title, product.category, product.description].some((value) =>
          value.toLowerCase().includes(keyword),
        ),
    );
  const selected = visible.find(({ product }) => product.id === selectedId);
  const cartCount = lines.reduce((count, line) => count + line.quantity, 0);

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
    if (
      !(target instanceof HTMLElement) ||
      target.closest(
        "input, textarea, select, [contenteditable], summary, .raw-file-dialog",
      )
    )
      return;

    if (panel || (target !== document.body && !target.closest(".archive")))
      return;
    const isIndependentControl =
      target.closest("button, a") && !target.closest(".inventory-row");

    const index = indexPane.current;
    const record = recordPane.current;
    const rows = Array.from(
      index?.querySelectorAll<HTMLButtonElement>(".inventory-row") ?? [],
    );
    const focusedRow = rows.findIndex((row) => row === target);
    const selectedIndex = visible.findIndex(
      (entry) => entry.product.id === selected?.product.id,
    );
    const current = focusedRow >= 0 ? focusedRow : selectedIndex;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const inRecord = record?.contains(target);
      if (event.key === "ArrowRight" && !inRecord && visible.length) {
        event.preventDefault();
        selectEntry(visible[Math.max(0, current)]);
        record?.focus();
      } else if (event.key === "ArrowLeft" && inRecord) {
        event.preventDefault();
        const row = rows[Math.max(0, selectedIndex)];
        if (row) row.focus();
        else index?.focus();
      }
      return;
    }

    if (isIndependentControl || !rows.length) return;
    const direction = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const rowJump = { Home: -Infinity, End: Infinity }[event.key];
    const offset = direction ?? (focusedRow >= 0 ? rowJump : undefined);
    if (offset === undefined) return;

    const next =
      current < 0
        ? offset > 0
          ? 0
          : rows.length - 1
        : Math.max(0, Math.min(rows.length - 1, current + offset));
    event.preventDefault();
    setSelectedId(visible[next].product.id);
    if (!record?.contains(target)) rows[next].focus();
  });

  useEffect(() => {
    if (compact || !active) return;
    window.addEventListener("keydown", handleNavigation);
    return () => window.removeEventListener("keydown", handleNavigation);
  }, [active, compact]);

  function selectEntry(entry: InventoryEntry, trigger?: HTMLButtonElement) {
    setSelectedId(entry.product.id);
    if (compact) {
      trigger?.focus({ preventScroll: true });
      setPanel("record");
    }
  }

  function addToCart(id: string) {
    add(id);
    setPanel("cart");
  }

  function resetFilters() {
    setFilter("All gear");
    setSearch("");
  }

  return (
    <>
      <a className='skip-link' href='#inventory'>
        Skip to inventory
      </a>
      <m.main
        ref={archive}
        className='archive screen-signal'
        data-cart-loaded={cartCount > 0 || undefined}
        id='inventory'
        tabIndex={-1}
        initial={focusOnEntry ? { opacity: 0, y: 7 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className='archive-corners' aria-hidden='true'>
          <span />
          <span />
          <span />
          <span />
        </div>
        <header className='archive-masthead'>
          <span className='brand'>
            <Brand />
          </span>
          <details className='bulletin'>
            <summary>
              <ChevronRight size={15} aria-hidden='true' /> Research bulletin /
              34112
            </summary>
            <div className='bulletin-text'>
              <h2>Cortex Vision / Pattern Readout</h2>
              <p>
                The subjects reported a recurring pattern after exposure.
                Research filed the reports under successful adaptation. Textile
                reproduction is pending review.
              </p>
              <a className='terminal-link bulletin-files-link' href='/lore' onClick={onOpenLore}>
                Open research files <span aria-hidden='true'>→</span>
              </a>
            </div>
          </details>
        </header>

        <div className='archive-layout'>
          <div className='archive-directory'>
            <p className='archive-department'>RTS / Distribution terminal</p>
            <h1 className='archive-title'>
              <span className='archive-title-label'>Welcome</span>
              <span className='sr-only'>Employee name redacted</span>
              <span
                className='welcome-name'
                aria-hidden='true'
                data-glitch='[0x?F//%##]'
              >
                [0x7F::#%?]
              </span>
            </h1>

            <section
              className='inventory-pane'
              ref={indexPane}
              tabIndex={compact ? undefined : -1}
              aria-labelledby='index-heading'
            >
              <div className='index-heading'>
                <h2 id='index-heading'>Employee Uniform Orders</h2>
                {catalog.isSuccess && (
                  <p aria-live='polite'>
                    {visible.length} {visible.length === 1 ? "item" : "items"}
                  </p>
                )}
              </div>
              <div className='inventory-tools'>
                <div className='search-form'>
                  <Search size={15} aria-hidden='true' />
                  <input
                    type='search'
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder='Find issued gear'
                    aria-label='Search inventory'
                  />
                </div>
                <div
                  className='filters'
                  aria-label='Filter by category'
                  role='group'
                >
                  {filters.map((item) => (
                    <button
                      key={item}
                      className='filter'
                      aria-pressed={filter === item}
                      onClick={() => setFilter(item)}
                    >
                      {item === "All gear" ? "All" : item}
                    </button>
                  ))}
                </div>
              </div>
              {catalog.isPending && (
                <>
                  <p className='sr-only' role='status'>
                    Loading inventory…
                  </p>
                  <ul className='inventory-rows' aria-hidden='true'>
                    {Array.from({ length: 6 }, (_, index) => (
                      <li key={index} className='inventory-skeleton'>
                        <span />
                        <span />
                        <span />
                        <span />
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {catalog.isError && (
                <div className='index-empty' role='alert'>
                  <p>{catalog.error.message}</p>
                  <button
                    className='outline-button'
                    onClick={() => catalog.refetch()}
                  >
                    Retry inventory
                  </button>
                </div>
              )}
              {catalog.isSuccess &&
                (visible.length ? (
                  <ul className='inventory-rows'>
                    {visible.map((entry) => (
                      <InventoryRow
                        key={entry.product.id}
                        entry={entry}
                        selected={entry.product.id === selected?.product.id}
                        onSelect={(trigger) => selectEntry(entry, trigger)}
                      />
                    ))}
                  </ul>
                ) : (
                  <div className='index-empty'>
                    <p>
                      {keyword || filter !== "All gear"
                        ? "No items match these filters."
                        : "No items are available to order."}
                    </p>
                    {(keyword || filter !== "All gear") && (
                      <button className='outline-button' onClick={resetFilters}>
                        Clear filters
                      </button>
                    )}
                  </div>
                ))}
            </section>
          </div>
          {!compact && (
            <section
              className='record-pane'
              ref={recordPane}
              tabIndex={-1}
              aria-label='Selected item record'
            >
              {selected ? (
                <ProductDetails
                  key={selected.product.id}
                  entry={selected}
                  add={addToCart}
                />
              ) : (
                <p className='record-empty'>
                  Select an item to view its record.
                </p>
              )}
            </section>
          )}
        </div>
        <SystemReadout />
      </m.main>
      <AnimatePresence>
        {cartCount > 0 && (
          <m.button
            key='cart-access'
            className='cart-trigger cart-overlay'
            type='button'
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setPanel("cart")}
          >
            <ShoppingBag size={16} aria-hidden='true' />
            <span>Cart</span>
            <span className='cart-count'>{cartCount}</span>
          </m.button>
        )}
      </AnimatePresence>
      <AnimatePresence mode='wait'>
        {compact && panel === "record" && selected && (
          <Drawer
            key='record'
            title={`Issue record / ${selected.number}`}
            fullWidth
            onClose={() => setPanel(null)}
          >
            <ProductDetails
              key={selected.product.id}
              entry={selected}
              add={addToCart}
            />
          </Drawer>
        )}
        {panel === "cart" && (
          <Drawer key='cart' title='Your cart' onClose={() => setPanel(null)}>
            <Cart
              products={products}
              lines={lines}
              change={change}
              loading={catalog.isPending}
            />
          </Drawer>
        )}
      </AnimatePresence>
    </>
  );
}
