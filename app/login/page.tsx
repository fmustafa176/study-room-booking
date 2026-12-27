import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="panel mx-auto max-w-md">
      <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}
