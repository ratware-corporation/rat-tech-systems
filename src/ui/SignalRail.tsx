const traces = [
  "[0F7C::#6D? / 6B19 00A7]",
  "[9EE1//C3? / 24BA #F0]",
  "[H2D0::7FE / ?B46 020D]",
  "[A007//8?2 / 4E5B D11#]",
]

export function SignalRail({ signal }: { signal: number }) {
  return (
    <div className="signal-rail" aria-hidden="true">
      <span>{traces[signal % traces.length]}</span>
      <span>{traces[(signal + 2) % traces.length]}</span>
    </div>
  );
}
