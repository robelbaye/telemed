import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/auth/profile', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (response.data.success) {
          setUser(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch user profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  if (loading) {
    return <div className="dashboard">⏳ {t('processing')}</div>;
  }

  if (!user) {
    return <div className="dashboard">❌ {t('failed_to_load_profile')}</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 {t('dashboard')}</h1>
        <p>👋 {t('welcome')}, {user.firstName} {user.lastName}</p>
      </div>
      
      <main>
        <div className="user-info">
          <h2>👤 {t('your_profile')}</h2>
          <p><strong>👨 {t('name')}:</strong> {user.firstName} {user.lastName}</p>
          <p><strong>📧 {t('email')}:</strong> {user.email}</p>
          <p><strong>📱 {t('phone')}:</strong> {user.phone}</p>
          <p><strong>👤 {t('role')}:</strong> {t(user.role)}</p>
          <p><strong>📊 {t('status')}:</strong> {user.status}</p>
        </div>
        
        <div className="dashboard-content">
          <div className="card">
            <h2>⚡ {t('quick_actions')}</h2>
            <div className="actions">
              <Link to="/instant-call" className="action-button primary">
                🚀 {t('start_instant_call')}
              </Link>
              <button className="action-button secondary">
                📅 {t('schedule_appointment')}
              </button>
              <button className="action-button secondary">
                📄 {t('view_medical_records')}
              </button>
            </div>
          </div>
          
          {user.role === 'doctor' && (
            <div className="card">
              <h2>👨‍⚕️ {t('doctor_panel')}</h2>
              <div className="doctor-actions">
                <button className="action-button secondary">
                  🕒 {t('set_availability')}
                </button>
                <button className="action-button secondary">
                  📅 {t('view_appointments')}
                </button>
                <button className="action-button secondary">
                  💰 {t('view_earnings')}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;