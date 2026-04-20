import React, { useState, useEffect } from 'react';
import { useSpaceStore } from './store/useSpaceStore';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import Viewport from './components/Viewport';
import Chat from './components/Chat';
import FloorPreview from './components/FloorPreview';
import { PanelLeftClose, PanelLeftOpen, MessageSquare, Layout, Box, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Error Boundary Component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-red-500/50 rounded-xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Something went wrong</h2>
            <div className="bg-black/50 rounded-lg p-4 mb-6 overflow-auto max-h-48">
              <code className="text-sm text-red-400 font-mono">
                {this.state.error?.message || "Unknown error"}
              </code>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const { viewMode, setViewMode } = useSpaceStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="h-screen w-screen overflow-hidden bg-brand-bg flex font-sans">
      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="h-full border-r border-brand-border glass-panel z-20 overflow-hidden flex-shrink-0"
          >
            <div className="w-[320px] h-full">
              <Sidebar />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <motion.main 
        layout
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="flex-1 relative flex flex-col min-w-0"
      >
        {/* Top Header/Toolbar */}
        <header className="h-16 border-b border-brand-border bg-white/50 backdrop-blur-sm flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600"
              title={sidebarOpen ? "Close Sidebar" : "Open Sidebar"}
            >
              {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>
            <div className="h-6 w-px bg-brand-border mx-2" />
            <h1 className="text-lg font-semibold text-slate-800 tracking-tight">AI Space Designer</h1>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('2D')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === '2D' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Layout size={16} />
              2D Plan
            </button>
            <button
              onClick={() => setViewMode('3D')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === '3D' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Box size={16} />
              3D View
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setChatOpen(!chatOpen)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                chatOpen ? 'bg-slate-900 text-white' : 'bg-white border border-brand-border text-slate-700 hover:bg-slate-50'
              }`}
            >
              <MessageSquare size={18} />
              AI Assistant
            </button>
          </div>
        </header>

        {/* Viewport Area */}
        <div className="flex-1 relative bg-slate-50 overflow-hidden">
          <Viewport />
          
          {/* Floating Toolbar */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
            <Toolbar />
          </div>

          {/* 2D Mini Preview (when in 3D mode) */}
          {viewMode === '3D' && (
            <div className="absolute bottom-6 right-6 w-64 h-64 rounded-2xl overflow-hidden border border-brand-border shadow-2xl glass-panel z-10">
              <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
                <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">2D Preview</div>
              </div>
              <FloorPreview />
            </div>
          )}
        </div>

        {/* Chat Overlay */}
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              className="absolute top-20 right-6 bottom-6 w-96 z-30 pointer-events-none"
            >
              <div className="h-full pointer-events-auto">
                <Chat onClose={() => setChatOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
