import type { Session, User } from "@supabase/supabase-js";

export type Profile = {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  course: string | null;
  cohort: string | null;
  gender: string | null;
  links: unknown;
  created_at: string;
};

export type AuthValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
};
