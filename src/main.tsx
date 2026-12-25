import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { getRouter } from './router';
import '@fontsource-variable/familjen-grotesk';
import './styles.css';

const router = getRouter();

// The build-time copy for readers without JavaScript (scripts/prerender.mjs) has done its job.
document.getElementById('static')?.remove();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
