"use client";

export default function ErrorPage() {
  return (
    <div className="max-w-xl" role="alert">
      <h1>This page could not be loaded</h1>
      <p className="mt-4 text-lg">The booking service may be offline. Wait a moment, then reload.</p>
      <button className="btn mt-6" onClick={() => window.location.reload()}>Reload</button>
    </div>
  );
}
