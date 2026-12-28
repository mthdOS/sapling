const FACES = [
  { name: "Compose Sans", className: "font-sans" },
  { name: "Compose Serif", className: "font-serif" },
  { name: "Compose Mono", className: "font-mono" },
];

export default function Typefaces() {
  return (
    <dl className="grid w-full gap-8">
      {FACES.map(({ name, className }) => (
        <div key={name}>
          <dt className="text-muted-foreground text-sm">{name}</dt>
          <dd className={`mt-1 text-3xl leading-tight tracking-tight ${className}`}>
            The quick brown fox
          </dd>
        </div>
      ))}
    </dl>
  );
}
