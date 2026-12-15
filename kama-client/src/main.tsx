import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { BrowserRouter } from 'react-router-dom';
import SmoothScrollProvider from './providers/SmoothScrollProvider';
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <StrictMode>
      <SmoothScrollProvider>
        <App />
      </SmoothScrollProvider>
    </StrictMode>
  </BrowserRouter>,
);
