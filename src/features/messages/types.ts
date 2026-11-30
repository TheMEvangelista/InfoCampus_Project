export interface Person {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
}

export interface MessageItem {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
  recipient_id: string;
  read: boolean;
}
