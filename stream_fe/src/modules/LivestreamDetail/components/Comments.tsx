import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import Empty from '@/components/common/Empty';
import { CommentForm, CommentList } from '@/components/common/NestedComments';
import { Button } from '@/components/ui/button';
import { eventService } from '@/services/event';
import { selectProfile } from '@/store/profileSlice';
import { formatComments } from '@/utils/formatCommentList';

const Comments = () => {
  const queryClient = useQueryClient();
  const { profile } = useSelector(selectProfile);
  const id = '0199013f-8c4e-7008-b239-fcc1c3e0fb9a';
  const { data: commentsData } = useQuery({
    queryKey: ['comments', id],
    queryFn: async () => eventService.getCommentList(id.toString()),
  });

  const { mutate: createCommentMutate, isPending: isCreateCommentPending } =
    useMutation({
      mutationFn: eventService.createComment,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['comments'] });
      },
    });

  const { mutate: likeCommentMutate, isPending: isLikeCommentPending } =
    useMutation({
      mutationFn: eventService.postLikeComment,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['comments'] });
      },
    });

  // FUNCTIONS
  const formattedComments = useMemo(
    () => formatComments(commentsData?.items || []),
    [commentsData],
  );
  return (
    <section className="px-4">
      <Button variant="stroke_green" className="mb-2">
        Comment
      </Button>
      <CommentForm
        eventId={id}
        onCreate={createCommentMutate}
        isPending={isCreateCommentPending}
      />

      {formattedComments.length > 0 ? (
        <CommentList
          userId={profile?.id}
          eventId={id}
          comments={formattedComments}
          isMinimal
          onCreate={createCommentMutate}
          onLike={likeCommentMutate}
          isPending={isCreateCommentPending || isLikeCommentPending}
        />
      ) : (
        <Empty content="No comments yet" />
      )}
    </section>
  );
};

export default Comments;
