import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function History({ onBack }){
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(()=>{ (async()=>{
    setLoading(true)
    try{
      const token = localStorage.getItem('token')
      const res = await axios.get('/api/builder/history',{ headers: { Authorization: `Bearer ${token}` } })
      setList(res.data)
    }catch(e){ console.error(e) }
    setLoading(false)
  })() },[])

  const [selectedHistory, setSelectedHistory] = useState(null)

  return (
    <div className="builder-area">
      <button className="btn btn-link back-button mb-4" onClick={onBack}>
        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
        Back to Dashboard
      </button>

      <div className="card-hero p-5">
        <h2 className="text-center mb-4">Project History</h2>
        
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {list.length === 0 && !loading && (
          <div className="text-center py-5">
            <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24" className="text-muted mb-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
            <h5 className="text-muted">No Project History Yet</h5>
            <p className="text-muted mb-0">Your generated architectures will appear here</p>
          </div>
        )}

        <div className="history-grid">
          {list.map(h => (
            <div key={h.id} className="history-card" onClick={() => setSelectedHistory(selectedHistory?.id === h.id ? null : h)}>
              <div className="history-card-header">
                <h5 className="history-title">{h.title}</h5>
                <div className="history-date">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  {new Date(h.createdAt).toLocaleDateString()} at {new Date(h.createdAt).toLocaleTimeString()}
                </div>
              </div>
              
              <div className="history-prompt">
                {h.prompt}
              </div>

              {selectedHistory?.id === h.id && (
                <div className="history-details fade-in">
                  <div className="result-card mt-4">
                    <h4 className="section-title">Architecture Overview</h4>
                    <div className="content-box">
                      <pre>{h.resultJson.architecture}</pre>
                    </div>
                  </div>

                  <div className="result-card mt-4">
                    <h4 className="section-title">Class Diagram</h4>
                    <div className="content-box">
                      <pre>{h.resultJson.classDiagram}</pre>
                    </div>
                  </div>

                  <div className="result-card mt-4">
                    <h4 className="section-title">Use Case Diagram</h4>
                    <div className="content-box">
                      {h.resultJson.useCaseMermaid ? (
                        <div className="mermaid" dangerouslySetInnerHTML={{__html: h.resultJson.useCaseMermaid}}></div>
                      ) : (
                        <pre>No use-case diagram available.</pre>
                      )}
                    </div>
                  </div>

                  <div className="result-card mt-4">
                    <h4 className="section-title">Detailed Architecture</h4>
                    <div className="content-box">
                      <pre>{h.resultJson.detailedArchitecture}</pre>
                    </div>
                  </div>

                  <div className="text-center mt-4">
                    <a 
                      className="btn btn-outline-primary" 
                      href={`data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(h.resultJson))}`} 
                      download={`${h.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-architecture.json`}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                      </svg>
                      Download as JSON
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
