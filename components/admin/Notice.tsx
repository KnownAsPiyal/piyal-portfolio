export default function Notice({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const error = get("error");
  const saved = get("saved");
  const deleted = get("deleted");
  if (error) return <p className="notice error" role="alert">{error}</p>;
  if (saved) return <p className="notice" role="status">{saved === "1" ? "Saved. The live site is updated." : `Saved "${saved}". The live site is updated.`}</p>;
  if (deleted) return <p className="notice" role="status">Deleted "{deleted}".</p>;
  return null;
}
