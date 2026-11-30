import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  useTogglePostLikeMutation,
  useDeletePostMutation,
  useUpdatePostMutation,
  useCreateReportMutation,
  useCreateCommentMutation,
} from "../../../api/posts.queries";

interface UsePostActionsParams {
  postId: string;
  initialContent: string;
  commentsDisabled: boolean;
  userId?: string;
}

export function usePostActions({
  postId,
  initialContent,
  commentsDisabled,
  userId,
}: UsePostActionsParams) {
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(initialContent);

  const toggleLikeMutation = useTogglePostLikeMutation();
  const deletePostMutation = useDeletePostMutation();
  const updatePostMutation = useUpdatePostMutation();
  const createReportMutation = useCreateReportMutation();
  const createCommentMutation = useCreateCommentMutation();

  function like() {
    if (!userId) {
      toast.error("Entre na sua conta para curtir.");
      return;
    }
    toggleLikeMutation.mutate({ postId, userId });
  }

  async function copyLink() {
    const postUrl = new URL(window.location.href);
    postUrl.searchParams.set("publicacao", postId);
    postUrl.hash = `post-${postId}`;
    try {
      await navigator.clipboard.writeText(postUrl.toString());
      toast.success("Link copiado!");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  function deletePost() {
    if (!userId) return;
    if (!window.confirm("Excluir esta publicação? Essa ação não pode ser desfeita.")) return;
    deletePostMutation.mutate(postId, {
      onSuccess: () => {
        toast.success("Publicação excluída.");
      },
      onError: (error) => toast.error(error.message),
    });
  }

  function updatePost() {
    if (!editedContent.trim()) {
      toast.error("A publicação não pode ficar vazia.");
      return;
    }
    updatePostMutation.mutate(
      { id: postId, updates: { content: editedContent.trim() } },
      {
        onSuccess: () => {
          setEditing(false);
          toast.success("Publicação atualizada.");
        },
        onError: (error) => toast.error(error.message),
      },
    );
  }

  function toggleComments() {
    updatePostMutation.mutate(
      { id: postId, updates: { comments_enabled: commentsDisabled } },
      {
        onSuccess: () => {
          toast.success(commentsDisabled ? "Comentários ativados." : "Comentários desativados.");
        },
        onError: (error) => toast.error(error.message),
      },
    );
  }

  function reportPost() {
    if (!userId) {
      toast.error("Entre na sua conta para denunciar.");
      return;
    }
    createReportMutation.mutate(
      {
        reporter_id: userId,
        item_type: "post",
        item_id: postId,
        reason: "Denúncia de publicação",
      },
      {
        onSuccess: () => toast.success("Denúncia enviada para análise."),
        onError: (error) => toast.error(error.message),
      },
    );
  }

  function submitComment(e: FormEvent) {
    e.preventDefault();
    if (!userId) {
      toast.error("Entre para comentar.");
      return;
    }
    if (!comment.trim()) return;

    setBusy(true);
    createCommentMutation.mutate(
      {
        post_id: postId,
        author_id: userId,
        content: comment.trim(),
      },
      {
        onSuccess: () => {
          setComment("");
          setBusy(false);
          toast.success("Comentário enviado!");
        },
        onError: (error) => {
          setBusy(false);
          toast.error(error.message);
        },
      },
    );
  }

  return {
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
  };
}
