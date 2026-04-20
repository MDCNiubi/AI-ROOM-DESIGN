import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

console.log("Main.tsx is running!");

// Global error handler to catch issues before/during React mount
window.addEventListener('error', (event) => {
  console.error("Global error caught:", event.error);
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = "color: white; background: red; padding: 20px; position: fixed; bottom: 0; left: 0; z-index: 9999; width: 100%;";
  errorDiv.innerText = `Global Error: ${event.error?.message || 'Unknown error'}`;
  document.body.appendChild(errorDiv);
});

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error("Root element not found");
  
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  console.log("React mount called");
} catch (error) {
  console.error("Mount error:", error);
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = "color: white; background: red; padding: 20px; position: fixed; bottom: 0; left: 0; z-index: 9999; width: 100%;";
  errorDiv.innerText = `Mount Error: ${error instanceof Error ? error.message : String(error)}`;
  document.body.appendChild(errorDiv);
}
