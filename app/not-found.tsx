import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl">
      <h1>Page not found</h1>
      <Link href="/" className="btn mt-6">Go to the home page</Link>
    </div>
  );
}
