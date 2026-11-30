import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth";
import type { Post } from "../../types";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { commentsQueryOptions } from "../../api/posts.queries";
import { usePostActions } from "./functions/usePostActions";
import { PostHeader } from "./components/PostHeader";
import { PostMedia } from "./components/PostMedia";
import { PostActions } from "./components/PostActions";
import { PostComments } from "./components/PostComments";

export function PostCard({ post }: { post: Post }) {
  const { user } = useAuth();
  const isAuthor = user?.id === post.author_id;
  const commentsDisabled = post.comments_enabled === false;
  const liked = post.post_likes.some((l) => l.user_id === user?.id);

  const comments = useQuery(commentsQueryOptions.byPost(post.id));

  const {
    comment,
    setComment,
    showComments,
    setShowComments,
    busy,
    editing,
    setEditing,
    editedContent,
    setEditedContent,
    like,
    copyLink,
    deletePost,
    updatePost,
    toggleComments,
    reportPost,
    submitComment,
  } = usePostActions({
    postId: post.id,
    initialContent: post.content,
    commentsDisabled,
    userId: user?.id,
  });

  return (
    <article
      id={`post-${post.id}`}
      className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
    >
      <PostHeader
        authorProfile={post.profiles}
        community={post.communities}
        createdAt={post.created_at}
        isAuthor={isAuthor}
        commentsDisabled={commentsDisabled}
        onEdit={() => {
          setEditedContent(post.content);
          setEditing(true);
        }}
        onToggleComments={toggleComments}
        onDelete={deletePost}
        onReport={reportPost}
        onCopyLink={() => void copyLink()}
      />

      {editing ? (
        <div className="mt-4 space-y-2">
          <Textarea
            value={editedContent}
            onChange={(event) => setEditedContent(event.target.value)}
            rows={4}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={updatePost}>
              Salvar
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{post.content}</p>
      )}

      <PostMedia imageUrl={post.image_url} linkUrls={post.link_urls} />

      <PostActions
        liked={liked}
        likesCount={post.post_likes.length}
        commentsCount={post.comments.length}
        onLike={like}
        onShare={() => void copyLink()}
        onToggleComments={() => setShowComments(!showComments)}
      />

      {showComments && !commentsDisabled && (
        <PostComments
          comment={comment}
          onCommentChange={setComment}
          onSubmitComment={submitComment}
          busy={busy}
          commentsData={comments.data}
        />
      )}
    </article>
  );
}
