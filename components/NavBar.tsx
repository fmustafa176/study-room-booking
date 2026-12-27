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
    <header className="border-b border-line bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-6">
        <Link href="/" className="mr-auto font-semibold whitespace-nowrap">Campus Study Rooms</Link>
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className="whitespace-nowrap underline-offset-8 hover:underline aria-[current=page]:underline"
          >
            {label}
          </Link>
        ))}
        {session ? (
          <button
            className="link cursor-pointer whitespace-nowrap"
            onClick={() => {
              queryClient.clear();
              signOut({ callbackUrl: "/" });
            }}
          >
            Log out {session.user.name}
          </button>
        ) : (
          status === "unauthenticated" && <Link href="/login" className="link whitespace-nowrap">Log in</Link>
        )}
      </nav>
    </header>
  );
}
