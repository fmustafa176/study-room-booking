import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel max-w-xl">
      <p className="font-mono text-muted">404</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Page not found</h1>
      <Link href="/" className="btn mt-6">Go to the home page</Link>
    </div>
  );
}
