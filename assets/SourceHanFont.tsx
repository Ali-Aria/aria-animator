import React, {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile} from 'remotion';

let fontPromise: Promise<void> | undefined;
const loadFonts = () => {
  if (!fontPromise) {
    fontPromise = Promise.all([
      ['SourceHanSansSC-Regular.otf', '400'],
      ['SourceHanSansSC-Bold.otf', '700'],
    ].map(async ([file, weight]) => {
      const font = new FontFace('Source Han Sans SC', `url("${staticFile(`fonts/source-han-sans/${file}`)}")`, {weight});
      document.fonts.add(await font.load());
    })).then(() => undefined);
  }
  return fontPromise;
};

export const SourceHanFont: React.FC<React.PropsWithChildren> = ({children}) => {
  const [handle] = useState(() => delayRender('Loading local Source Han Sans SC fonts', {timeoutInMilliseconds: 60000}));
  useEffect(() => {
    loadFonts().then(() => continueRender(handle)).catch((error) => cancelRender(error));
  }, [handle]);
  return <AbsoluteFill style={{fontFamily: '"Source Han Sans SC", sans-serif', fontWeight: 700, fontSynthesis: 'none'}}>{children}</AbsoluteFill>;
};
