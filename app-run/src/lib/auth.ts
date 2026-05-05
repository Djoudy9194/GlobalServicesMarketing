import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function requireAdminPage() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (user.user_metadata?.role !== "admin") {
    redirect("/admin/login");
  }

  return user;
}

export async function requireAdminRoute() {
  const user = await getAuthenticatedUser();

  if (!user || user.user_metadata?.role !== "admin") {
    return { authorized: false as const };
  }

  return { authorized: true as const, user };
}