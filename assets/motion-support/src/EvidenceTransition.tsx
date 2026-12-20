import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {evidenceMatte,evidencePose,type EvidenceWindow} from './evidence';

export type EvidenceTransitionProps = React.PropsWithChildren<EvidenceWindow & {
  time?:number; background?:string;
}>;
export const EvidenceTransition:React.FC<EvidenceTransitionProps>=({children,time,background='#FFFFFF',...window})=>{
  const frame=useCurrentFrame(),{fps,width}=useVideoConfig();
  const pose=evidencePose(time??frame/fps,width,fps,window);
  if(!pose.visible)return null;
  const matte=evidenceMatte(pose,width);
  return <AbsoluteFill data-evidence-phase={pose.phase} style={{overflow:'hidden'}}>
    <AbsoluteFill data-evidence-matte style={{background,clipPath:`inset(0 ${matte.right}px 0 ${matte.left}px)`}} />
    <AbsoluteFill data-evidence-content style={{transform:`translateX(${pose.x}px)`}}>
      {children}
    </AbsoluteFill>
  </AbsoluteFill>;
};
