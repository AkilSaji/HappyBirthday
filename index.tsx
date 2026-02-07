import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { MicProvider } from './contexts/MicContext';
import { MicGate } from './components/MicGate';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <MicProvider>
      <MicGate>
        <App />
      </MicGate>
    </MicProvider>
  </React.StrictMode>
);