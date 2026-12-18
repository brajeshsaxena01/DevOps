export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-dvh flex-col items-start justify-center gap-5">
      <h1 className="text-5xl font-medium tracking-tight">No route to this page</h1>
      <p className="text-muted">The address may have changed or been mistyped.</p>
      <a href="/" className="text-network underline underline-offset-4">Go to the home page</a>
    </main>
  );
}
