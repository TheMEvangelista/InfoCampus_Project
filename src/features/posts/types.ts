export type PostAuthor = {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
};

export type Post = {
  id: string;
  author_id: string;
  community_id: string | null;
  content: string;
  image_url: string | null;
  link_urls: string[];
  comments_enabled: boolean;
  created_at: string;
  profiles: PostAuthor | null;
  communities: { name: string; slug: string } | null;
  post_likes: { user_id: string }[];
  comments: { id: string }[];
};
