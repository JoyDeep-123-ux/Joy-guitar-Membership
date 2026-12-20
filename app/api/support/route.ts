import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { kind, name, phone, message } = await req.json().catch(() => ({}));
  if (!["help", "refund"].includes(kind) || !name?.trim() || !phone?.trim() || !message?.trim())
    return NextResponse.json({ error: "Please fill all fields." }, { status: 400 });
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Not configured yet." }, { status: 503 });
  const user = await getCurrentUser();
  const { error } = await admin.from("support_requests").insert({
    kind,
    name: String(name).slice(0, 80),
    phone: String(phone).slice(0, 20),
    message: String(message).slice(0, 1000),
    user_id: user?.id ?? null,
    email: user?.email ?? null,
    status: "open",
  });
  if (error) {
    console.error("support insert failed", error.code, error.message);
    return NextResponse.json({ error: "Could not send. Please message Joy on WhatsApp." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
