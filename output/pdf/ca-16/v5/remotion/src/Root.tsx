import React from 'react';
import { Composition, Still } from 'remotion';
import {
  StillPage1Play,
  StillPage2Ask,
  StillPage3Think,
  StillPage4Tired,
  StillPage5Rest,
  StillPractice1Recall,
  StillPractice2YourTurn,
  StillPractice3WalkHome,
} from './BookStillsV5';
import { ConThayTheNaoV4, PoseSheetV4 } from './VideoV4';
import { FPS, HEIGHT, TIMELINE_V4, WIDTH } from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ConThayTheNaoV5"
        component={ConThayTheNaoV4}
        durationInFrames={TIMELINE_V4.totalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Still id="PoseSheetV5" component={PoseSheetV4} width={WIDTH} height={HEIGHT} />
      <Still id="StillPage1Play" component={StillPage1Play} width={1280} height={720} />
      <Still id="StillPage2Ask" component={StillPage2Ask} width={1280} height={720} />
      <Still id="StillPage3Think" component={StillPage3Think} width={1280} height={720} />
      <Still id="StillPage4Tired" component={StillPage4Tired} width={1280} height={720} />
      <Still id="StillPage5Rest" component={StillPage5Rest} width={1280} height={720} />
      <Still id="StillPractice1Recall" component={StillPractice1Recall} width={1280} height={720} />
      <Still
        id="StillPractice2YourTurn"
        component={StillPractice2YourTurn}
        width={1280}
        height={720}
      />
      <Still
        id="StillPractice3WalkHome"
        component={StillPractice3WalkHome}
        width={1280}
        height={720}
      />
    </>
  );
};
