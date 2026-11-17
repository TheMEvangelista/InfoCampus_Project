import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "../context/AuthProvider";

export type UserRole = "admin" | "editor" | "member";

export function useRoles() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user-roles", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user!.id);
      if (error) throw error;
      const roles = (data ?? []).map((r) => r.role) as UserRole[];
      return {
        roles,
        isAdmin: roles.includes("admin"),
        isStaff: roles.some((r) => r === "admin" || r === "editor"),
      };
    },
  });
}

export function useIsAdmin() {
  const roles = useRoles();
  return {
    ...roles,
    data: roles.data?.isAdmin,
  };
}

export function useIsStaff() {
  const roles = useRoles();
  return {
    ...roles,
    data: roles.data?.isStaff,
  };
}
