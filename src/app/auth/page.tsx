import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { getCurrentUser } from "@/lib/auth/session";
import { AuroraBackground } from "@glinui/ui";

const AURORA_COLORS = ["#d946ef", "#a21caf", "#7c3aed"];

export const dynamic = "force-dynamic";

export default async function AuthPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  // stale cookie without DB session — drop it so middleware lets auth through
  const jar = await cookies();
  if (jar.get(SESSION_COOKIE)) {
    jar.delete(SESSION_COOKIE);
  }

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-[#07080c]">
      <AuroraBackground
        colors={AURORA_COLORS}
        intensity={0.18}
        blur={110}
        blobCount={3}
        duration={18}
      />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-8 px-5 py-12 sm:px-8">
        <header className="flex flex-col gap-3 text-center">
          <p className="text-xs font-semibold tracking-[0.12em] text-fuchsia-300/90 uppercase">
            Vietnam Wallet
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tighter text-white sm:text-4xl">
            Вход в кошелёк
          </h1>
        </header>
        <AuthForm />
      </div>
    </div>
  );
}
