'use client';
import { SvgWorkspace } from './SvgWorkspace';

export const SvgViewer = () => <SvgWorkspace tab="preview" />;
export const SvgToPng = () => <SvgWorkspace tab="png" />;
export const SvgToDataUri = () => <SvgWorkspace tab="uri" />;
export const SvgToReact = () => <SvgWorkspace tab="react" />;
export const SvgToReactNative = () => <SvgWorkspace tab="native" />;
