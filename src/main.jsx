import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ClientLoginGate } from './components/ClientLoginGate';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#f7f8f4] flex items-center justify-center p-6">
          <div className="gc-card max-w-md w-full p-6 text-center space-y-3">
            <h1 className="text-xl font-bold text-[#183e31]">Something went wrong</h1>
            <p className="text-xs text-[#66726b]">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl gc-btn-green text-xs font-bold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ClientLoginGate>
        {({ trialInfo, onClientLogout }) => (
          <App trialInfo={trialInfo} onClientLogout={onClientLogout} />
        )}
      </ClientLoginGate>
    </ErrorBoundary>
  </React.StrictMode>
);
