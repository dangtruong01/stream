import { Gift, Smile } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { Input } from '@/components/ui/input';
import { selectProfile } from '@/store/profileSlice';

interface IChat {
  livestreamDetailData: any;
}
const Chat: React.FC<IChat> = ({ livestreamDetailData }) => {
  const [chats, setChats] = useState(livestreamDetailData.chats);
  const [message, setMessage] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { profile, isLoggedIn } = useSelector(selectProfile);
  const handleSubmit = () => {
    if (message.trim() && profile.avatar) {
      const newChat = {
        id: Date.now(),
        author: { name: 'me', avatar: profile.avatar },
        message: message.trim(),
        time: Date.now(),
      };
      setChats([...chats, newChat]);
      setMessage('');
    }
  };
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chats]);

  return (
    <div className="relative">
      <div
        ref={chatContainerRef}
        className="p-4 space-y-4 h-[500px] overflow-y-auto relative pb-20"
      >
        {chats.map((chat: any) => (
          <div key={chat.id} className="flex gap-3">
            <img
              src={chat.author.avatar}
              alt={`${chat.author.name} avatar`}
              className="w-8 h-8 rounded-full flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-cyan-400 truncate">
                  @{chat.author.name}
                </span>
              </div>
              <p className="text-sm text-slate-300 break-words leading-relaxed">
                {chat.message}
              </p>
            </div>
          </div>
        ))}
      </div>
      {isLoggedIn && (
        <div className="px-4 absolute bottom-0 left-0 w-full bg-[inherit]">
          <div className="flex gap-2 items-center">
            <div className="flex-1 relative">
              <Input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Send a message"
                className="rounded-xl"
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                <button className="p-1.5 text-slate-400 hover:text-white transition-colors">
                  <Smile size={16} />
                </button>
                <button className="p-1.5 text-slate-400 hover:text-white transition-colors">
                  <Gift size={16} className="text-accents-yellow" />
                </button>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              disabled={!message.trim()}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg text-sm font-medium transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
