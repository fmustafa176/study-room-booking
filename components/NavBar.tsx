"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavBar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const links = [
    ["/resources", "Study rooms"],
    ...(session?.user.role === "staff" ? [["/staff", "Staff"]] : [["/dashboard", "My bookings"]]),
  ];

  return (
    <header className="bg-sign">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 px-4 py-2 sm:px-6">
        <Link href="/" className="w-full pt-2 text-lg sm:mr-auto sm:w-auto sm:py-2.5 font-extrabold whitespace-nowrap">Campus Study Rooms</Link>
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className="border-b-4 border-transparent pt-3 pb-2 font-bold whitespace-nowrap hover:border-ink/30 aria-[current=page]:border-ink"
          >
            {label}
          </Link>
        ))}
        {session ? (
          <button
            className="cursor-pointer border-b-4 border-transparent pt-3 pb-2 whitespace-nowrap hover:border-ink/30"
            onClick={() => {
              queryClient.clear();
              signOut({ callbackUrl: "/" });
            }}
          >
            Log out<span className="hidden sm:inline"> {session.user.name}</span>
          </button>
        ) : (
          status === "unauthenticated" && <Link href="/login" className="border-b-4 border-transparent pt-3 pb-2 whitespace-nowrap hover:border-ink/30">Log in</Link>
        )}
      </nav>
    </header>
  );
}
