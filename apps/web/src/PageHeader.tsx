export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header>
      <h1 className="font-serif text-3xl text-ink-title">{title}</h1>
      {description && (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink">{description}</p>
      )}
    </header>
  );
}
