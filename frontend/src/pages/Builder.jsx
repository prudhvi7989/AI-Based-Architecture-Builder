import React, { useState, useEffect } from 'react'
import axios from 'axios'
import mermaid from 'mermaid'

export default function Builder({ onBack }){
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: '',
    scale: '',
    requirements: {
      users: '',
      security: '',
      performance: '',
      integrations: ''
    },
    technical: {
      stack: '',
      database: '',
      hosting: ''
    }
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [msg, setMsg] = useState(null)
  const [step, setStep] = useState(1)
  const [showTips, setShowTips] = useState(false)
  const [currentTips, setCurrentTips] = useState([])
  const [isTipsMinimized, setIsTipsMinimized] = useState(false)
  const [tipsPanelPos, setTipsPanelPos] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  useEffect(()=>{ mermaid.initialize({ startOnLoad:false }) },[])

  function updateFormData(field, value) {
    setFormData(prev => {
      if (field.includes('.')) {
        const [category, subfield] = field.split('.')
        return {
          ...prev,
          [category]: {
            ...prev[category],
            [subfield]: value
          }
        }
      }
      return {
        ...prev,
        [field]: value
      }
    })
  }

  function generatePrompt() {
    const sections = [
      `Project Type: ${formData.type}`,
      `Scale: ${formData.scale}`,
      `Description: ${formData.description}`,
      '\nDetailed Requirements:',
      `1. Users and Traffic Patterns:`,
      `   - Expected Load: ${formData.requirements.users}`,
      `   - Consider implementing load balancing and caching strategies`,
      
      `\n2. Security Requirements:`,
      `   - Security Needs: ${formData.requirements.security}`,
      `   - Implement industry standard security practices`,
      `   - Consider authentication, authorization, and data encryption`,
      
      `\n3. Performance Specifications:`,
      `   - Performance Targets: ${formData.requirements.performance}`,
      `   - Optimize for scalability and response times`,
      `   - Consider implementing performance monitoring`,
      
      `\n4. Integration Points:`,
      `   - Required Integrations: ${formData.requirements.integrations}`,
      `   - Implement proper API versioning and documentation`,
      `   - Consider using message queues for async operations`,
      
      '\nTechnical Specifications:',
      `1. Technology Stack:`,
      `   - Preferred Technologies: ${formData.technical.stack}`,
      `   - Ensure technology choices support scalability`,
      `   - Consider containerization and microservices if appropriate`,
      
      `\n2. Database Architecture:`,
      `   - Database Requirements: ${formData.technical.database}`,
      `   - Plan for data backup and recovery`,
      `   - Consider data partitioning and replication strategies`,
      
      `\n3. Deployment and Infrastructure:`,
      `   - Hosting Requirements: ${formData.technical.hosting}`,
      `   - Implement CI/CD pipelines`,
      `   - Consider infrastructure as code`,
      `   - Plan for monitoring and logging`,
      
      '\nAdditional Considerations:',
      '- Implement proper error handling and logging',
      '- Consider disaster recovery and business continuity',
      '- Plan for future scalability and maintenance',
      '- Include monitoring and alerting systems',
      '- Consider implementing feature flags for gradual rollouts',
      '- Plan for data migration strategies',
      '- Include documentation requirements'
    ]
    return sections.join('\n')
  }

  async function run(e){
    e?.preventDefault()
    setMsg(null)
    setLoading(true)
    try{
      const token = localStorage.getItem('token')
      const prompt = generatePrompt()
      const res = await axios.post('/api/builder/generate',{ 
        title: formData.title || 'Untitled Project', 
        prompt 
      },{ 
        headers: { Authorization: `Bearer ${token}` } 
      })
      setResult(res.data.result)
      setMsg('Generated successfully')
      generateFinalTips()
      // render mermaid if available
      setTimeout(()=>{ try{ if(res.data.result.useCaseMermaid){ mermaid.init(undefined, document.querySelectorAll('.mermaid')) } }catch(e){ console.error(e) } },500)
    }catch(e){ setMsg(e.response?.data?.message || e.message) }
    setLoading(false)
  }

  function generateFinalTips() {
    const tips = [
      `Project Type: ${formData.type}`,
      `Scale Level: ${formData.scale}`,
      `Expected Users/Traffic: ${formData.requirements.users}`,
      `Security Focus: Implement ${formData.requirements.security}`,
      `Performance Target: ${formData.requirements.performance}`,
      `Technology Stack: ${formData.technical.stack}`,
      `Database: ${formData.technical.database}`,
      `Deployment: ${formData.technical.hosting}`,
      '',
      'Key Implementation Recommendations:',
      '✓ Set up comprehensive monitoring and logging',
      '✓ Implement CI/CD pipelines for automated deployment',
      '✓ Plan for data backup and disaster recovery',
      '✓ Use containerization for consistency across environments',
      '✓ Implement proper error handling and graceful degradation',
      '✓ Consider implementing feature flags for gradual rollouts',
      '✓ Ensure API versioning and documentation',
      '✓ Plan for horizontal and vertical scalability'
    ];
    setCurrentTips(tips);
    setShowTips(true);
  }

  function isStepValid() {
    switch(step) {
      case 1:
        return formData.title && formData.description && formData.type && formData.scale;
      case 2:
        return Object.values(formData.requirements).every(v => v);
      case 3:
        return Object.values(formData.technical).every(v => v);
      default:
        return false;
    }
  }

  function handleNextStep() {
    if (isStepValid()) {
      setStep(step + 1);
    }
  }

  function handleTipsMouseDown(e) {
    if (e.target.closest('.tips-controls') || e.target.closest('.btn-close')) {
      return;
    }
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - tipsPanelPos.x,
      y: e.clientY - tipsPanelPos.y
    });
  }

  useEffect(() => {
    function handleMouseMove(e) {
      if (!isDragging) return;
      setTipsPanelPos({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }

    function handleMouseUp() {
      setIsDragging(false);
    }

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  const projectTypes = [
    'Web Application',
    'Mobile App',
    'Microservices',
    'Enterprise System',
    'E-commerce Platform',
    'API Service',
    'Data Processing Pipeline',
    'IoT System',
    'Other'
  ]

  const scales = [
    'Startup/MVP',
    'Small Business',
    'Medium Enterprise',
    'Large Enterprise',
    'Global Scale'
  ]

  return (
    <>
      <div className="builder-area">
        <button className="btn btn-link back-button mb-4" onClick={onBack}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Dashboard
        </button>

      <div className="card-hero">
        <div className="input-section p-5">
          <h2 className="text-center mb-4">AI Architecture Builder</h2>
          {msg && (
            <div className={`alert ${msg === 'Generated successfully' ? 'alert-success' : 'alert-danger'} fade-in mb-4`}>
              {msg}
            </div>
          )}
          
          <div className="steps-indicator mb-4">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>
              <div className="step-number">1</div>
              <div className="step-title">Basic Info</div>
            </div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <div className="step-number">2</div>
              <div className="step-title">Requirements</div>
            </div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <div className="step-number">3</div>
              <div className="step-title">Technical</div>
            </div>
          </div>

          {step === 1 && (
            <div className="step-content fade-in">
              <div className="form-group mb-4">
                <label className="form-label">Project Title</label>
                <input 
                  className="form-control form-control-lg" 
                  placeholder="Enter a title for your project"
                  value={formData.title}
                  onChange={e => updateFormData('title', e.target.value)}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Project Type</label>
                <select 
                  className="form-select form-select-lg"
                  value={formData.type}
                  onChange={e => updateFormData('type', e.target.value)}
                >
                  <option value="">Select project type...</option>
                  {projectTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Project Scale</label>
                <select 
                  className="form-select form-select-lg"
                  value={formData.scale}
                  onChange={e => updateFormData('scale', e.target.value)}
                >
                  <option value="">Select project scale...</option>
                  {scales.map(scale => (
                    <option key={scale} value={scale}>{scale}</option>
                  ))}
                </select>
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Project Description</label>
                <div className="suggestion-box mb-2">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <div>
                    <strong>Tips for a good description:</strong>
                    <ul className="suggestion-list">
                      <li>Core functionalities and features</li>
                      <li>Business goals and objectives</li>
                      <li>User roles and interactions</li>
                      <li>Key workflows and processes</li>
                    </ul>
                  </div>
                </div>
                <textarea 
                  className="form-control form-control-lg" 
                  rows={4}
                  placeholder="Describe your project's main features and goals..."
                  value={formData.description}
                  onChange={e => updateFormData('description', e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-content fade-in">
              <div className="form-group mb-4">
                <label className="form-label">Expected Users/Traffic</label>
                <input 
                  className="form-control form-control-lg"
                  placeholder="e.g., 1000 daily active users, 100 concurrent users"
                  value={formData.requirements.users}
                  onChange={e => updateFormData('requirements.users', e.target.value)}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Security Requirements</label>
                <textarea 
                  className="form-control form-control-lg"
                  rows={3}
                  placeholder="Describe security needs (authentication, authorization, compliance requirements...)"
                  value={formData.requirements.security}
                  onChange={e => updateFormData('requirements.security', e.target.value)}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Performance Requirements</label>
                <textarea 
                  className="form-control form-control-lg"
                  rows={3}
                  placeholder="Describe performance needs (response times, throughput, availability...)"
                  value={formData.requirements.performance}
                  onChange={e => updateFormData('requirements.performance', e.target.value)}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Integration Requirements</label>
                <textarea 
                  className="form-control form-control-lg"
                  rows={3}
                  placeholder="List any external systems, APIs, or services to integrate with"
                  value={formData.requirements.integrations}
                  onChange={e => updateFormData('requirements.integrations', e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-content fade-in">
              <div className="form-group mb-4">
                <label className="form-label">Preferred Technology Stack</label>
                <textarea 
                  className="form-control form-control-lg"
                  rows={3}
                  placeholder="List preferred technologies, frameworks, or languages"
                  value={formData.technical.stack}
                  onChange={e => updateFormData('technical.stack', e.target.value)}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Database Preferences</label>
                <textarea 
                  className="form-control form-control-lg"
                  rows={3}
                  placeholder="Describe database requirements (type, scalability, data structure...)"
                  value={formData.technical.database}
                  onChange={e => updateFormData('technical.database', e.target.value)}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Hosting & Deployment</label>
                <textarea 
                  className="form-control form-control-lg"
                  rows={3}
                  placeholder="Describe hosting requirements (cloud provider, deployment needs...)"
                  value={formData.technical.hosting}
                  onChange={e => updateFormData('technical.hosting', e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="d-flex justify-content-between mt-4">
            {step > 1 && (
              <button 
                className="btn btn-outline-primary btn-lg"
                onClick={() => setStep(step - 1)}
              >
                Previous
              </button>
            )}
            <div className="ms-auto">
              {step < 3 ? (
                <button 
                  className="btn btn-primary btn-lg"
                  onClick={handleNextStep}
                  disabled={!isStepValid()}
                >
                  Next
                </button>
              ) : (
                <button 
                  className="btn btn-primary btn-lg"
                  onClick={run}
                  disabled={loading || !isStepValid()}
                >
                  {loading ? (
                    <span>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Generating Architecture...
                    </span>
                  ) : 'Generate Architecture'}
                </button>
              )}
            </div>
          </div>
        </div>

        {result && (
          <div className="results-section px-5 pb-5 fade-in">
            <div className="result-section-header">
              <h3>Generated Architecture Design</h3>
              <p className="text-muted">Based on your requirements, here's the recommended architecture:</p>
            </div>

            {/* Summary Section */}
            <div className="summary-card mb-4">
              <h4 className="section-title">Project Summary</h4>
              <div className="summary-content">
                <div className="summary-grid">
                  <div className="summary-item">
                    <label>Project Title</label>
                    <div className="summary-value">{formData.title}</div>
                  </div>
                  <div className="summary-item">
                    <label>Project Type</label>
                    <div className="summary-value">{formData.type}</div>
                  </div>
                  <div className="summary-item">
                    <label>Scale</label>
                    <div className="summary-value">{formData.scale}</div>
                  </div>
                  <div className="summary-item">
                    <label>Expected Users/Traffic</label>
                    <div className="summary-value">{formData.requirements.users}</div>
                  </div>
                </div>

                <div className="summary-full-width">
                  <label>Description</label>
                  <div className="summary-value">{formData.description}</div>
                </div>

                <div className="summary-grid">
                  <div className="summary-item">
                    <label>Security Requirements</label>
                    <div className="summary-value">{formData.requirements.security}</div>
                  </div>
                  <div className="summary-item">
                    <label>Performance Requirements</label>
                    <div className="summary-value">{formData.requirements.performance}</div>
                  </div>
                </div>

                <div className="summary-full-width">
                  <label>Integration Requirements</label>
                  <div className="summary-value">{formData.requirements.integrations}</div>
                </div>

                <div className="summary-grid">
                  <div className="summary-item">
                    <label>Technology Stack</label>
                    <div className="summary-value">{formData.technical.stack}</div>
                  </div>
                  <div className="summary-item">
                    <label>Database Preferences</label>
                    <div className="summary-value">{formData.technical.database}</div>
                  </div>
                </div>

                <div className="summary-full-width">
                  <label>Hosting & Deployment</label>
                  <div className="summary-value">{formData.technical.hosting}</div>
                </div>
              </div>
            </div>

            {/* Architecture Design Section */}

            <div className="result-card">
              <h4 className="section-title">
                Architecture Overview
                <span className="section-subtitle">High-level system design and components</span>
              </h4>
              <div className="content-box">
                <div className="architecture-overview">
                  <pre>{result.architecture}</pre>
                  <div className="architecture-meta">
                    <div className="meta-item">
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                      </svg>
                      <span>Security Considerations</span>
                      <ul className="meta-list">
                        <li>Authentication & Authorization</li>
                        <li>Data Encryption</li>
                        <li>Security Best Practices</li>
                      </ul>
                    </div>
                    <div className="meta-item">
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                      </svg>
                      <span>Performance Features</span>
                      <ul className="meta-list">
                        <li>Caching Strategies</li>
                        <li>Load Balancing</li>
                        <li>Scalability Options</li>
                      </ul>
                    </div>
                    <div className="meta-item">
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/>
                      </svg>
                      <span>Data Management</span>
                      <ul className="meta-list">
                        <li>Data Flow</li>
                        <li>Storage Solutions</li>
                        <li>Backup Strategies</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="result-card mt-4">
              <h4 className="section-title">
                Class Diagram
                <span className="section-subtitle">Core components and their relationships</span>
              </h4>
              <div className="content-box">
                <pre>{result.classDiagram}</pre>
                <div className="diagram-tips">
                  <strong>Key Components:</strong>
                  <ul>
                    <li>Core business entities and their attributes</li>
                    <li>Service layer classes and responsibilities</li>
                    <li>Data access and repository classes</li>
                    <li>Utility and helper classes</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="result-card mt-4">
              <h4 className="section-title">Use Case Diagram</h4>
              <div className="content-box">
                {result.useCaseMermaid ? (
                  <div className="mermaid" dangerouslySetInnerHTML={{__html: result.useCaseMermaid}}></div>
                ) : (
                  <pre>No use-case diagram available.</pre>
                )}
              </div>
            </div>

            <div className="result-card mt-4">
              <h4 className="section-title">Detailed Architecture</h4>
              <div className="content-box">
                <pre>{result.detailedArchitecture}</pre>
              </div>
            </div>

            <div className="text-center mt-5">
              <div className="d-flex gap-3 justify-content-center">
                <a 
                  className="btn btn-outline-primary btn-lg" 
                  href={`data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(result))}`} 
                  download="architecture.json"
                >
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                  Download as JSON
                </a>
                <button 
                  className="btn btn-primary btn-lg"
                  onClick={() => {
                    setResult(null);
                    setStep(1);
                    setShowTips(false);
                    setFormData({
                      title: '',
                      description: '',
                      type: '',
                      scale: '',
                      requirements: {
                        users: '',
                        security: '',
                        performance: '',
                        integrations: ''
                      },
                      technical: {
                        stack: '',
                        database: '',
                        hosting: ''
                      }
                    });
                  }}
                >
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="me-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                  </svg>
                  Create Another
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    
    {showTips && (
      <div 
        className={`tips-panel show ${isTipsMinimized ? 'minimized' : ''} ${isDragging ? 'dragging' : ''}`}
        style={{
          position: 'fixed',
          left: `${tipsPanelPos.x}px`,
          top: `${tipsPanelPos.y}px`,
          cursor: isDragging ? 'grabbing' : 'auto'
        }}
      >
        <div 
          className="tips-header" 
          style={{ 
            padding: '16px 20px', 
            backgroundColor: '#f0f7ff', 
            borderBottom: '1px solid var(--gray-200)', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            cursor: 'grab',
            userSelect: 'none'
          }}
          onMouseDown={handleTipsMouseDown}
        >
          <h5 className="m-0">Implementation Suggestions</h5>
          <div className="tips-controls" style={{ display: 'flex', gap: '8px' }}>
            <button 
              className="tips-btn-minimize"
              onClick={() => setIsTipsMinimized(!isTipsMinimized)}
              title={isTipsMinimized ? 'Expand' : 'Minimize'}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {isTipsMinimized ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18"/>
                )}
              </svg>
            </button>
            <button 
              className="btn-close"
              onClick={() => setShowTips(false)}
            ></button>
          </div>
        </div>
        {!isTipsMinimized && (
          <div className="tips-content">
            <ul className="tips-list">
              {currentTips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )}

    {!showTips && result && (
      <button 
        className="tips-toggle-btn"
        onClick={() => setShowTips(true)}
        title="Open Suggestions"
      >
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </button>
    )}
    </>
  )
}
