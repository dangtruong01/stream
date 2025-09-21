import { useQuery } from '@tanstack/react-query';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';

import Empty from '@/components/common/Empty';
import { CommentList } from '@/components/common/NestedComments';
import { eventService } from '@/services/event';
import { selectProfile } from '@/store/profileSlice';
import { formatComments } from '@/utils/formatCommentList';

const Mention = () => {
  const { profile } = useSelector(selectProfile);
  const { data: mentionList } = useQuery({
    queryKey: ['mention'],
    queryFn: async () => eventService.getUserComments(profile?.id),
    enabled: !!profile?.id,
  });

  const formattedMentions = useMemo(
    () => formatComments(mentionList?.items || []),
    [mentionList],
  );

  if (mentionList?.items.length === 0) {
    return <Empty content="No mention found" />;
  }

  return (
    <div>
      <CommentList comments={formattedMentions} isForDisplay />
    </div>
  );
};

export default Mention;
