import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useToast } from '../contexts/ToastContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { showError, showSuccess } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Basic validation
    if (!email || !password) {
      showError(t('all_fields_required'));
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/auth/login', {
        email,
        password
      });

      if (response.data.success) {
        // Show success message
        showSuccess(t('login_successful'));
        
        // Save token to localStorage
        localStorage.setItem('token', response.data.data.token);
        
        // Redirect to dashboard after a short delay to allow toast to be seen
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        showError(response.data.message || t('login_failed'));
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('login_failed');
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Google login handler
  const handleGoogleLogin = () => {
    // This would integrate with Google OAuth in a real implementation
    console.log('Google login clicked');
    // For now, we'll just show an alert
    showError('Google Sign-in would be implemented here');
  };

  return (
    <div className="auth-page">
      <div className="auth-form animate-fade-in-down">
        <h2>{t('login_title')}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">{t('email_or_phone')}</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder={t('enter_email')}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">{t('password')}</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder={t('enter_password')}
            />
          </div>
          
          <button type="submit" disabled={loading}>
            {loading ? t('processing') : t('login_button')}
          </button>
        </form>
        
        {/* Google Sign-in Button */}
        <div className="google-login">
          <button 
            type="button" 
            className="google-button"
            onClick={handleGoogleLogin}
          >
            <span className="google-icon">G</span>
            {t('sign_in_with_google')}
          </button>
        </div>
        
        <div className="form-footer">
          <p>
            {t('dont_have_account')} <Link to="/register">{t('sign_up')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;