import React from 'react';
import { Composition } from 'remotion';
import { FilmView, filmMetadata } from './film/FilmView';

/** Film = one phone-pack video (src/films/<name>.tsx), rendered by engine/make.mjs */
export const RemotionRoot: React.FC = () => (
  <Composition id="Film" component={FilmView} calculateMetadata={filmMetadata} defaultProps={{ film: 'test_sala' }} durationInFrames={1} fps={30} width={720} height={1280} />
);
