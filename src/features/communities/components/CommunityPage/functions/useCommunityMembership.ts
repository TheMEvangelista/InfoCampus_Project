import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/features/auth";
import type { Community } from "../../../types";

export function useCommunityMembership(community: Community | undefined, member: boolean) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  async function toggleMembership() {
    if (!user) {
      toast.error("Entre na sua conta para participar.");
      return;
    }
    if (!community) return;
    setBusy(true);
    const result = member
      ? await supabase
          .from("community_members")
          .delete()
          .eq("community_id", community.id)
          .eq("user_id", user.id)
      : await supabase
          .from("community_members")
          .insert({ community_id: community.id, user_id: user.id });
    setBusy(false);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["communities"] });
    toast.success(member ? "Você saiu da comunidade." : "Você entrou na comunidade!");
  }

  return { toggleMembership, busy };
}
