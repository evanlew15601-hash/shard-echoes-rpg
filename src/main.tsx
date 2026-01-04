import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { RootErrorBoundary } from './ErrorBoundary';

createRoot(document.getElementById('root') as HTMLElement).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>
);
