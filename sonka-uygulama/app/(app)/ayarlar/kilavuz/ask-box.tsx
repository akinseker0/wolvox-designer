export function AskBox({ enabled, reason }: { enabled: boolean; reason?: string }) {
  if (!enabled) return <p className="muted">{reason}</p>;
  return null;
}
