export type Community = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  community_members: { user_id: string }[];
};
