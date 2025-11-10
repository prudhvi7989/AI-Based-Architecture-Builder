import React, { useState } from 'react'
import Builder from './Builder.jsx'
import History from './History.jsx'

export default function Dashboard({ user, onLogout }){
  const [view, setView] = useState('home')
  return (
    <div>
      <header className="header">
        <div className="container d-flex justify-content-between align-items-center">
          <div className="brand">🏗️ ArchitectAI</div>
          <div className="d-flex align-items-center gap-3">
            {view === 'home' && (
              <>
                <button className="nav-link" onClick={() => setView('history')}>
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  History
                </button>
                <button className="btn btn-link" onClick={onLogout}>Sign Out</button>
              </>
            )}
          </div>
        </div>
      </header>
      
      <div className="container-hero">
        {view === 'home' && (
          <>
            <h1>Welcome to Your Workspace</h1>
            <p className="text-muted">ArchitectAI helps you design architectures, class diagrams and use-case diagrams using ChatGPT.</p>
            <div className="d-flex justify-content-center gap-3 mt-4">
              <button className="btn btn-primary btn-lg" onClick={() => setView('builder')}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
                New Project
              </button>
              <button className="btn btn-outline-primary btn-lg" onClick={() => setView('history')}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                View History
              </button>
            </div>
          </>
        )}
      </div>

      <div className="container" style={{maxWidth:1100}}>
        {view==='home' && (
          <>
            <div className="card-grid">
              <div className="card-hero"> <h5>AI-Powered Design</h5><p className="text-muted small">Generate optimized layouts and component diagrams.</p></div>
              <div className="card-hero"> <h5>Smart Documentation</h5><p className="text-muted small">Auto-generate specs and deployment notes.</p></div>
              <div className="card-hero"> <h5>Team Collaboration</h5><p className="text-muted small">Share and save runs in history.</p></div>
            </div>
            <div className="card-hero" style={{marginTop:20}}>
              <h5>About ArchitectAI</h5>
              <p className="text-muted">This demo uses ChatGPT to produce architecture descriptions, mermaid diagrams for use-cases, and class diagrams. Save results to your history for later review.</p>
            </div>
          </>
        )}

        {view === 'builder' && <Builder onBack={() => setView('home')} />}
        {view === 'history' && <History onBack={() => setView('home')} />}
      </div>
    </div>
  )
}
