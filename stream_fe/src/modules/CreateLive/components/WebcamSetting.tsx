import { Settings2 } from 'lucide-react';
import React from 'react';
import Webcam from 'react-webcam';

import { Button } from '@/components/ui/button';

const WebcamSetting = () => {
  return (
    <div className="w-full max-h-[500px] overflow-hidden relative">
      <Webcam
        className="w-full h-[512px] object-cover"
        videoConstraints={{
          width: 1280,
          height: 720,
          facingMode: 'user',
        }}
      />
      <div className="absolute top-4 left-3 flex gap-x-2">
        <Button variant="beta" className="bg-alert-success-main">
          Conntected
        </Button>
        <Button variant="beta" className="bg-black bg-opacity-80 gap-x-1">
          <Settings2 size={12} className="text-white" />
          <p className="text-white text-xs"> Setting</p>
        </Button>
      </div>
    </div>
  );
};

export default WebcamSetting;
