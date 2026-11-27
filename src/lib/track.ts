/** Fire a conversion event to whichever analytics tool is loaded. Safe to call when none is. */
export function track(event: string, props?: Record<string, string>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { plausible?: (e: string, o?: object) => void; gtag?: (...a: unknown[]) => void };
  w.plausible?.(event, props ? { props } : undefined);
  w.gtag?.("event", event, props);
}
