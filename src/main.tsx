import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { getRouter } from './router';
import { SpiderLoader } from './components/SpiderLoader';
import './styles.css';

const router = getRouter();

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial load time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <SpiderLoader />;
  }

  return <RouterProvider router={router} />;
}

// The build-time copy for readers without JavaScript (scripts/prerender.mjs) has done its job.
document.getElementById('static')?.remove();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
