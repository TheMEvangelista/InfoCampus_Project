import { supabase } from "@/integrations/supabase/client";
import type { MessageItem, Person } from "../types";

export async function fetchMessages(userId: string): Promise<MessageItem[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("id,content,created_at,sender_id,recipient_id,read")
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as MessageItem[];
}

export async function fetchPeopleByIds(ids: string[]): Promise<Person[]> {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,full_name,avatar_url")
    .in("id", ids);

  if (error) throw new Error(error.message);
  return (data ?? []) as Person[];
}

export async function fetchFriends(userId: string): Promise<Person[]> {
  const { data: requests, error: requestsError } = await supabase
    .from("friend_requests")
    .select("requester_id,recipient_id")
    .eq("status", "accepted")
    .or(`requester_id.eq.${userId},recipient_id.eq.${userId}`);

  if (requestsError) throw new Error(requestsError.message);

  const ids = [
    ...new Set(
      (requests ?? []).map((request) =>
        request.requester_id === userId ? request.recipient_id : request.requester_id,
      ),
    ),
  ];

  if (!ids.length) return [];
  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,full_name,avatar_url")
    .in("id", ids);

  if (error) throw new Error(error.message);

  return ((data ?? []) as Person[]).sort(
    (a, b) =>
      a.full_name.localeCompare(b.full_name, "pt-BR") ||
      a.username.localeCompare(b.username, "pt-BR"),
  );
}

export async function markMessagesAsRead(messageIds: string[]): Promise<void> {
  if (!messageIds.length) return;
  const { error } = await supabase.from("messages").update({ read: true }).in("id", messageIds);
  if (error) throw new Error(error.message);
}

export async function sendMessage(input: {
  sender_id: string;
  recipient_id: string;
  content: string;
}): Promise<void> {
  const { error } = await supabase.from("messages").insert(input);
  if (error) throw new Error(error.message);
}

export async function findProfileByUsername(username: string): Promise<{ id: string } | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username.replace(/^@/, "").trim())
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}
