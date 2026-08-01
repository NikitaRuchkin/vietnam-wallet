import { NextResponse } from "next/server";

import {
  createSession,
  hashPassword,
  initialsFromName,
  sessionCookieOptions,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Проверьте логин, пароль и имя" },
        { status: 400 },
      );
    }

    const login = parsed.data.login.toLowerCase();
    const name = parsed.data.name.trim();
    const initials = initialsFromName(name);
    if (initials.length < 1) {
      return NextResponse.json(
        { error: "В имени должна быть хотя бы одна буква" },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({ where: { login } });
    if (existing) {
      return NextResponse.json(
        { error: "Такой логин уже занят" },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        login,
        passwordHash,
        name,
        initials,
      },
    });

    const token = await createSession(user.id);
    const response = NextResponse.json({
      user: {
        id: user.id,
        login: user.login,
        name: user.name,
        initials: user.initials,
      },
    });
    response.cookies.set(sessionCookieOptions(token));
    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ошибка регистрации";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
