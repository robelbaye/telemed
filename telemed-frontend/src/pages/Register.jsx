import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useToast } from '../contexts/ToastContext';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    dateOfBirth: '',
    gender: '',
    role: 'patient'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { showError, showSuccess } = useToast();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email || 
        !formData.phone || !formData.password || !formData.dateOfBirth || 
        !formData.gender) {
      showError(t('all_fields_required'));
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/auth/register', formData);

      if (response.data.success) {
        // Show success message
        showSuccess(t('registration_successful'));
        
        // Save token to localStorage
        localStorage.setItem('token', response.data.data.token);
        
        // Redirect to dashboard after a short delay to allow toast to be seen
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        showError(response.data.message || t('registration_failed'));
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('registration_failed');
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Google signup handler
  const handleGoogleSignup = () => {
    // This would integrate with Google OAuth in a real implementation
    console.log('Google signup clicked');
    // For now, we'll just show an alert
    showError('Google Sign-up would be implemented here');
  };

  return (
    <div className="auth-page">
      <div className="auth-form animate-fade-in-down">
        <h2>{t('register_title')}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">{t('first_name')}</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                placeholder={t('enter_first_name')}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="middleName">{t('middle_name')}</label>
              <input
                type="text"
                id="middleName"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
                placeholder={t('enter_middle_name')}
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="lastName">{t('last_name')}</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              placeholder={t('enter_last_name')}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">{t('email')}</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder={t('enter_email')}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="phone">{t('phone')}</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder={t('enter_phone')}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">{t('password')}</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder={t('enter_password')}
              minLength="6"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dateOfBirth">{t('date_of_birth')}</label>
              <input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="gender">{t('gender')}</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              >
                <option value="">{t('select_gender')}</option>
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
                <option value="other">{t('other')}</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="role">{t('role')}</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="patient">{t('patient')}</option>
              <option value="doctor">{t('doctor')}</option>
            </select>
          </div>
          
          <button type="submit" disabled={loading}>
            {loading ? t('processing') : t('register_button')}
          </button>
        </form>
        
        {/* Google Sign-up Button */}
        <div className="google-signup">
          <button 
            type="button" 
            className="google-button"
            onClick={handleGoogleSignup}
          >
            <span className="google-icon">G</span>
            {t('sign_up_with_google')}
          </button>
        </div>
        
        <div className="form-footer">
          <p>
            {t('already_have_account')} <Link to="/login">{t('sign_in')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;