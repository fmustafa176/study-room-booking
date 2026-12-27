"use client";

export default function ErrorPage() {
  return (
    <div className="panel max-w-xl" role="alert">
      <h1 className="text-2xl font-semibold tracking-tight">This page could not be loaded</h1>
      <p className="mt-3 text-muted">The booking service may be offline. Wait a moment, then reload.</p>
      <button className="btn mt-6" onClick={() => window.location.reload()}>Reload</button>
    </div>
  );
}
