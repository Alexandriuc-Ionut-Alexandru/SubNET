import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Aceeasi tema "DNS Matrix" ca aplicatia MVC (un singur fisier CSS pentru ambele)
import '../../src/WebApp/public/site.css';
import './app.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
