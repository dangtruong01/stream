import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import React from 'react';

import { CustomAvatar } from '@/components/common/CustomAvatar';
import { ROUTE } from '@/constants/routes';
import { eventService } from '@/services/event';
import { truncate } from '@/utils/truncate';

// import { Badge } from '@/components/ui/badge';
import Flex from '../Flex';
import IconButton from '../IconButton';
import { LinkBox } from '../LinkBox';
import Svg from '../Svg';
import Typography from '../Typography';

export interface ICommentProps {
  id: string;
  eventId: string;
  username?: string;
  userId?: string;
  avatar?: string;
  timestamp: string;
  content: string;
  likeCount?: number;
  replyCount?: number;
  likedByMe?: boolean;
  onReply: () => void;
  onLike: () => void;
  replyTo?: string;
  isMinimal?: boolean;
  isReplies?: boolean;
  isForDisplay?: boolean;
}

const Comment = ({
  id,
  eventId,
  username,
  userId,
  avatar,
  timestamp,
  content,
  likeCount,
  replyCount,
  likedByMe,
  onReply,
  onLike,
  replyTo,
  isMinimal = false,
  isReplies = false,
  isForDisplay = false,
}: ICommentProps) => {
  const { data: eventDetailData } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventService.getEventDetails(eventId),
  });

  return (
    <div className="flex space-x-4 mb-4" key={id}>
      <CustomAvatar src={avatar} isRounded />
      <div className="flex-1">
        <Flex className="flex-col lg:flex-row items-start lg:items-center mb-1">
          <Flex className="justify-between">
            <h4 className="font-bold text-text-a50">
              {truncate(username, 50) || truncate(userId)}
            </h4>
            <span className="text-13 text-text-a100">
              {format(new Date(timestamp), 'dd MMM')}
            </span>
          </Flex>
          {/* TODO: update badge when we have the data */}
          {/* {isMinimal && !isReplies && (
            <Badge variant="bet_yes">Yes • Micheal Jack • 62% Chance</Badge>
          )} */}
        </Flex>
        <Typography.Text size={15} className="mb-2">
          {replyTo && <span className="font-bold">@{replyTo} </span>}
          {content}
        </Typography.Text>

        {!isMinimal && !isReplies && (
          <LinkBox
            eventId={eventId}
            href={`${ROUTE.MARKETS}/${eventId}`}
            title={eventDetailData?.name}
            bet={{
              type: eventDetailData?.type || 'single',
            }}
          />
        )}

        {!isForDisplay && (
          <Flex className="space-x-2">
            <Flex className="gap-1">
              <IconButton isRounded onClick={onLike}>
                {likedByMe ? (
                  <Svg
                    key={`${id}_liked`}
                    src="/icons/favorite_filled.svg"
                    className="text-r-50"
                  />
                ) : (
                  <Svg
                    key={`${id}_like`}
                    src="/icons/favorite_border.svg"
                    className="text-icon-subtle"
                  />
                )}
              </IconButton>

              <Typography.Text className="text-text-a100">
                {likeCount}
              </Typography.Text>
            </Flex>
            <Flex className="gap-1">
              <IconButton isRounded onClick={onReply}>
                <Svg
                  src="/icons/chat_bubble_outline.svg"
                  className="text-text-a100"
                />
              </IconButton>
              <Typography.Text className="text-text-a100">
                {replyCount}
              </Typography.Text>
            </Flex>
            {/* <IconButton isRounded onClick={onShare}>
              <Svg src="/icons/launch.svg" className="text-text-a100" />
            </IconButton> */}
          </Flex>
        )}
      </div>
    </div>
  );
};

export default Comment;
