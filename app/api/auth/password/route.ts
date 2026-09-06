import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { sessions, users } from "../../../../db/schema";
import {
  getCurrentUser,
  hashPassword,
  randomToken,
  sha256,
  verifyPassword,
} from "../../../site-auth";

export async function POST(request: Request) {
  const current = await getCurrentUser();
  if (!current || current.source !== "site")
    return Response.json(
      { error: "Esta conta não utiliza uma senha do observatório." },
      { status: 403 },
    );
  const body = (await request.json()) as {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
  const currentPassword = String(body.currentPassword || ""),
    newPassword = String(body.newPassword || ""),
    confirmPassword = String(body.confirmPassword || "");
  if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword))
    return Response.json(
      { error: "A nova senha deve ter ao menos 8 caracteres, uma letra e um número." },
      { status: 400 },
    );
  if (newPassword !== confirmPassword)
    return Response.json({ error: "A confirmação da senha não confere." }, { status: 400 });
  try {
    const db = getDb(),
      [user] = await db.select().from(users).where(eq(users.email, current.email)).limit(1);
    if (!user || !(await verifyPassword(currentPassword, user.passwordSalt, user.passwordHash)))
      return Response.json({ error: "A senha atual está incorreta." }, { status: 401 });
    if (await verifyPassword(newPassword, user.passwordSalt, user.passwordHash))
      return Response.json({ error: "Escolha uma senha diferente da atual." }, { status: 400 });
    const password = await hashPassword(newPassword),
      token = randomToken(),
      now = new Date(),
      expires = new Date(now.getTime() + 30 * 86400000);
    await db.update(users).set({
      passwordHash: password.hash,
      passwordSalt: password.salt,
      mustChangePassword: false,
    }).where(eq(users.id, user.id));
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    await db.insert(sessions).values({
      tokenHash: await sha256(token),
      userId: user.id,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    });
    return new Response(JSON.stringify({ ok: true }), {
      headers: {
        "content-type": "application/json",
        "set-cookie": `obs_session=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`,
      },
    });
  } catch {
    return Response.json({ error: "Não foi possível alterar a senha agora." }, { status: 503 });
  }
}
