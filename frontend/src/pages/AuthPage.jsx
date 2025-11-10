import React, { useState } from 'react'
import axios from 'axios'

export default function AuthPage({ onAuth }){
  const [mode, setMode] = useState('signup')
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const [err, setErr] = useState(null)
  const [loading, setLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState({ isValid: false, errors: [] })
  const [emailError, setEmailError] = useState(null)

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Password validation
  const validatePassword = (password) => {
    const errors = [];
    
    if (password.length < 6) {
      errors.push('At least 6 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('At least one uppercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('At least one number');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('At least one special character (!@#$%^&*, etc)');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  };

  const handleEmailChange = (email) => {
    setForm({...form, email});
    if (email && !validateEmail(email)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError(null);
    }
  };

  const handlePasswordChange = (password) => {
    setForm({...form, password});
    const strength = validatePassword(password);
    setPasswordStrength(strength);
  };

  async function submit(e){
    e?.preventDefault()
    setErr(null)

    // Validate email
    if (mode === 'signup' && !validateEmail(form.email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    // Validate password for signup
    if (mode === 'signup' && !passwordStrength.isValid) {
      setErr('Password is too weak. Missing: ' + passwordStrength.errors.join(', '));
      return;
    }

    setLoading(true)
    try{
      const res = await axios.post(`/api/auth/${mode}`, form)
      onAuth(res.data.user, res.data.token)
    }catch(e){
      setErr(e.response?.data?.message || e.message)
    }finally{ setLoading(false) }
  }

  return (
    <div>
      <header className="header"><div className="container"><div className="brand">🏗️ AI Architecture Builder</div></div></header>
      <div className="container-hero">
        <div className="card-hero" style={{maxWidth:560, margin:'0 auto'}}>
          <h2>{mode==='login' ? 'Welcome back' : 'Sign up to AI Architecture Builder'}</h2>
          <p className="text-muted">Create architectures, class diagrams and use-case diagrams Using AI.</p>
          {err && <div className="alert alert-danger"><strong>Error:</strong> {err}</div>}
          <form onSubmit={submit}>
            {mode==='signup' && (
              <div className="form-group mb-3">
                <input 
                  className="form-control" 
                  placeholder="Full name" 
                  value={form.name} 
                  onChange={e=>setForm({...form,name:e.target.value})} 
                  required 
                />
              </div>
            )}
            
            <div className="form-group mb-3">
              <input 
                className={`form-control ${emailError ? 'is-invalid' : ''}`}
                placeholder="Email" 
                type="email" 
                value={form.email} 
                onChange={e=>handleEmailChange(e.target.value)}
                required 
              />
              {emailError && <div className="invalid-feedback d-block">{emailError}</div>}
            </div>

            {mode === 'signup' && (
              <div className="form-group mb-3">
                <input 
                  className={`form-control ${passwordStrength.errors.length > 0 && form.password ? 'is-invalid' : passwordStrength.isValid && form.password ? 'is-valid' : ''}`}
                  placeholder="Password" 
                  type="password" 
                  value={form.password} 
                  onChange={e=>handlePasswordChange(e.target.value)}
                  required 
                />
                {form.password && passwordStrength.errors.length > 0 && (
                  <div className="password-strength-warning">
                    <strong>Password is too weak. Missing:</strong>
                    <ul className="strength-errors">
                      {passwordStrength.errors.map((error, idx) => (
                        <li key={idx}>
                          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                          </svg>
                          {error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {passwordStrength.isValid && form.password && (
                  <div className="password-strength-success">
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                    Password strength: Strong
                  </div>
                )}
              </div>
            )}

            {mode === 'login' && (
              <div className="form-group mb-3">
                <input 
                  className="form-control"
                  placeholder="Password" 
                  type="password" 
                  value={form.password} 
                  onChange={e=>setForm({...form,password:e.target.value})}
                  required 
                />
              </div>
            )}

            <div className="d-grid">
              <button 
                className="btn btn-primary" 
                disabled={loading || (mode === 'signup' && (!passwordStrength.isValid || !!emailError || !form.name))}
              >
                {loading? 'Please wait...' : (mode==='login'? 'Login' : 'Create account')}
              </button>
            </div>
          </form>
          <hr />
          <div className="text-center">
            {mode==='login' ? <span>Don't have an account? <button className="btn btn-link" onClick={()=>{setMode('signup'); setErr(null); setPasswordStrength({isValid:false, errors:[]}); setEmailError(null);}}>Sign up</button></span>
              : <span>Have an account? <button className="btn btn-link" onClick={()=>{setMode('login'); setErr(null); setPasswordStrength({isValid:false, errors:[]}); setEmailError(null);}}>Login</button></span>}
          </div>
        </div>
      </div>
    </div>
  )
}
