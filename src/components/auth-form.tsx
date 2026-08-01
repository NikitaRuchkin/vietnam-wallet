"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Mode = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login" ? { login, password } : { login, password, name };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "Не удалось выполнить запрос");
      }
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel mx-auto w-full max-w-md rounded-[28px] p-6 sm:p-8">
      <div className="mb-6 flex gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5">
        <button
          type="button"
          className={
            mode === "login"
              ? "neon-btn flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold"
              : "ghost-btn flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold"
          }
          onClick={() => {
            setMode("login");
            setError(null);
          }}
        >
          Вход
        </button>
        <button
          type="button"
          className={
            mode === "register"
              ? "neon-btn flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold"
              : "ghost-btn flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold"
          }
          onClick={() => {
            setMode("register");
            setError(null);
          }}
        >
          Регистрация
        </button>
      </div>

      <form className="flex flex-col gap-4" onSubmit={submit}>
        <label className="flex flex-col gap-2">
          <span className="text-sm text-white/55">Логин</span>
          <input
            required
            autoComplete="username"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            className="glass-row rounded-xl px-4 py-3 text-white outline-none placeholder:text-white/30"
            placeholder="username"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm text-white/55">Пароль</span>
          <input
            required
            type="password"
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="glass-row rounded-xl px-4 py-3 text-white outline-none placeholder:text-white/30"
            placeholder="••••••••"
          />
        </label>

        <label
          className={
            mode === "register"
              ? "flex flex-col gap-2"
              : "pointer-events-none invisible flex flex-col gap-2"
          }
          aria-hidden={mode !== "register"}
        >
          <span className="text-sm text-white/55">Ваше имя</span>
          <input
            required={mode === "register"}
            minLength={2}
            maxLength={60}
            tabIndex={mode === "register" ? 0 : -1}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-row rounded-xl px-4 py-3 text-white outline-none placeholder:text-white/30"
            placeholder="Иван"
          />
        </label>

        <div className="min-h-5">
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="neon-btn rounded-xl px-5 py-3.5 text-sm font-semibold"
        >
          {loading
            ? "Секунду…"
            : mode === "login"
              ? "Войти"
              : "Создать аккаунт"}
        </button>
      </form>
    </div>
  );
}
