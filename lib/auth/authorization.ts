import { redirect } from "next/navigation";
import type { Permission } from "@/lib/access-control";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireAuthenticatedUser(returnTo = "/") {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  }

  return { supabase, user };
}

export async function requirePermission(
  permission: Permission,
  returnTo = "/",
) {
  const { supabase, user } = await requireAuthenticatedUser(returnTo);
  const { data, error } = await supabase.rpc("current_user_has_permission", {
    requested_permission: permission,
  });

  if (error || data !== true) {
    redirect("/unauthorized");
  }

  return { supabase, user };
}
