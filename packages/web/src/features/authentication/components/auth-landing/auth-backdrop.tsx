export function AuthBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      style={{ backgroundColor: 'var(--auth-background)' }}
    >
      <div
        className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full blur-3xl"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--auth-primary) 6%, transparent)',
        }}
      />
      <div
        className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full blur-3xl"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--auth-primary) 10%, transparent)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage: `radial-gradient(currentColor 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
          color: 'var(--auth-foreground)',
        }}
      />
    </div>
  );
}
