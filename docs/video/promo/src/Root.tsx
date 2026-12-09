import React from 'react';
import { Composition } from 'remotion';
import { Main } from './Main';
import { TOTAL_FRAMES } from './timeline';
import { FPS } from './theme';

export const Root: React.FC = () => (
  <Composition id="LetterpalDemo" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ bgm: true, voice: false }} />
);
