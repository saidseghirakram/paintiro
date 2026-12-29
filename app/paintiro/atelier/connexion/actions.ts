"use server";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { createSession } from "@/lib/session";

export type LoginState = { error?: string } | undefined;

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) return { error: "Email and password are required." };

  const rows = await sql`
    SELECT id, email, name, password_hash
    FROM admins
    WHERE email = ${email}
  `;

  const admin = rows[0];
  if (!admin) return { error: "Invalid credentials." };

  const valid = await bcrypt.compare(password, admin.password_hash as string);
  if (!valid) return { error: "Invalid credentials." };

  await createSession({
    adminId: admin.id as string,
    email: admin.email as string,
    name: admin.name as string,
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
  });

  redirect("/paintiro/atelier");
}
