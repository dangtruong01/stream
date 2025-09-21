import { Dices, MessageCircle } from 'lucide-react';
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';

import Bets from './Bets';
import Chat from './Chat';

const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => (
  <Button
    onClick={onClick}
    variant={active ? 'stroke_green' : 'terriary'}
    className="w-full gap-x-1"
  >
    {icon}
    <span>{label}</span>
  </Button>
);
interface IOption {
  livestreamDetailData: any;
}
const Option: React.FC<IOption> = ({ livestreamDetailData }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'bets'>('chat');
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 p-3 bg-theme-d800">
        <TabButton
          active={activeTab === 'chat'}
          onClick={() => setActiveTab('chat')}
          icon={<MessageCircle size={16} />}
          label="Chat"
        />
        <TabButton
          active={activeTab === 'bets'}
          onClick={() => setActiveTab('bets')}
          icon={<Dices size={16} />}
          label="Bets"
        />
      </div>
      {activeTab === 'bets' ? (
        <Bets />
      ) : (
        <Chat livestreamDetailData={livestreamDetailData} />
      )}
    </div>
  );
};

export default Option;
