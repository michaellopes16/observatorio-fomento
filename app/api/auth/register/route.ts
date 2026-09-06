import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { profiles, sessions, users } from "../../../../db/schema";
import { ADMIN_EMAIL, hashPassword, randomToken, sha256 } from "../../../site-auth";

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string; email?: string; password?: string; confirmPassword?: string };
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const password = String(body.password || "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return Response.json({ error: "Informe seu nome e um e-mail válido." }, { status: 400 });
  if (email === ADMIN_EMAIL) return Response.json({ error: "Este endereço é reservado para a administração." }, { status: 403 });
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return Response.json({ error: "A senha deve ter ao menos 8 caracteres, uma letra e um número." }, { status: 400 });
  if (password !== String(body.confirmPassword || "")) return Response.json({ error: "A confirmação da senha não confere." }, { status: 400 });
  try {
    const db = getDb();
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) return Response.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });
    const passwordData = await hashPassword(password), now = new Date();
    const [user] = await db.insert(users).values({ name, email, passwordHash: passwordData.hash, passwordSalt: passwordData.salt, role: "user", active: true, mustChangePassword: false, createdAt: now.toISOString() }).returning({ id: users.id });
    await db.insert(profiles).values({ email, name, institution: "", campus: "", role: "", areas: "[]", agencies: "[]", dailyAlerts: true, emailAlerts: false, updatedAt: now.toISOString() });
    const token = randomToken();
    await db.insert(sessions).values({ tokenHash: await sha256(token), userId: user.id, createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + 30 * 86400000).toISOString() });
    return new Response(JSON.stringify({ ok: true }), { status: 201, headers: { "content-type": "application/json", "set-cookie": `obs_session=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` } });
  } catch {
    return Response.json({ error: "Não foi possível concluir o cadastro agora." }, { status: 503 });
  }
}
