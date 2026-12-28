const SHADES = [5, 10, 17, 22, 55, 70];

export default function Shades() {
  return (
    <ul className="grid w-full grid-cols-3 gap-3 sm:grid-cols-6">
      {SHADES.map((shade) => (
        <li key={shade}>
          <div className="h-16" style={{ background: `var(--shade-${shade})` }} />
          <p className="mt-2 text-muted-foreground text-sm tabular-nums">{shade}%</p>
        </li>
      ))}
    </ul>
  );
}
