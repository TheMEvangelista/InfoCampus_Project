export type Author = {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  content: string;
  cover_url: string | null;
  created_at: string;
  featured: boolean;
  tags: string[];
  author_id: string | null;
  profiles: Author | null;
  categories: Category | null;
};
