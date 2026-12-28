import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DirectionA, DirectionB, DirectionC } from './Directions.tsx';
import { Specimen } from './Specimen.tsx';
import './styles.css';

const params = new URLSearchParams(location.search), theme = params.get('theme'), view = params.get('view') ?? 'specimen', app = params.get('app');
if (theme) document.documentElement.dataset.theme = theme;
if (app) document.documentElement.dataset.app = app;
const views: Record<string, ReactNode> = { specimen: <Specimen />, a: <DirectionA />, b: <DirectionB />, 'b-accent-ring': <DirectionB accentRing />, c: <DirectionC /> };
createRoot(document.getElementById('root')!).render(<StrictMode>{views[view]}</StrictMode>);
