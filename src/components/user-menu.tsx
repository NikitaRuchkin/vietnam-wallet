"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { AuthUser } from "@/lib/auth/constants";

type UserMenuProps = {
  user: AuthUser;
};

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth");
    router.refresh();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Меню пользователя"
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-fuchsia-300/50 bg-gradient-to-br from-fuchsia-400 to-violet-600 text-sm font-semibold tracking-tight text-white shadow-[0_0_24px_rgba(217,70,239,0.55)] transition-[filter,box-shadow] duration-200 hover:brightness-110"
        onClick={() => setOpen((value) => !value)}
      >
        {user.initials.slice(0, 2)}
      </button>

      {open ? (
        <div className="glass-panel absolute right-0 z-50 mt-3 min-w-[180px] overflow-hidden rounded-2xl border-white/15 p-1.5 shadow-xl">
          <div className="border-b border-white/10 px-3 py-2.5">
            <p className="truncate text-sm font-medium text-white">
              {user.name || user.login}
            </p>
            <p className="truncate text-xs text-white/45">{user.login}</p>
          </div>
          <button
            type="button"
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-fuchsia-200 transition-colors duration-200 hover:bg-fuchsia-500/15"
            onClick={logout}
          >
            Выйти
          </button>
        </div>
      ) : null}
    </div>
  );
}
