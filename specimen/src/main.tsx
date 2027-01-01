import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastHost, type GuidePlace } from '../../src/index.ts';
import { DirectionA, DirectionB, DirectionC } from './Directions.tsx';
import { MapParts } from './Map.tsx';
import { Flow } from './Flows.tsx';
import { ModeParts } from './Modes.tsx';
import { Specimen } from './Specimen.tsx';
import './styles.css';

const params = new URLSearchParams(location.search), theme = params.get('theme'), view = params.get('view') ?? 'specimen', app = params.get('app');
if (theme) document.documentElement.dataset.theme = theme;
if (app) document.documentElement.dataset.app = app;
const views: Record<string, ReactNode> = { specimen: <><Specimen /><ModeParts /></>, modes: <ModeParts />, map: <MapParts />, flow: <Flow place={params.get('place') as GuidePlace | null} />, a: <DirectionA />, b: <DirectionB />, 'b-accent-ring': <DirectionB accentRing />, c: <DirectionC /> };
createRoot(document.getElementById('root')!).render(<StrictMode>{views[view]}{(view === 'modes' || view === 'flow') && <ToastHost />}</StrictMode>);
