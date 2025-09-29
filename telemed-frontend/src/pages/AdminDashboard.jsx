import React, { useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('add-doctor');
  const [doctorData, setDoctorData] = useState({
    email: '',
    phone: '',
    password: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    licenseNumber: '',
    specialization: '',
    yearsOfExperience: '',
    medicalSchool: '',
    consultationFee: ''
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const { t } = useTranslation();

  const handleInputChange = (e) => {
    setDoctorData({
      ...doctorData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setMessage('');
    setMessageType('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/admin/doctors', doctorData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setMessage(t('doctor_added_successfully'));
        setMessageType('success');
        // Reset form
        setDoctorData({
          email: '',
          phone: '',
          password: '',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          gender: '',
          licenseNumber: '',
          specialization: '',
          yearsOfExperience: '',
          medicalSchool: '',
          consultationFee: ''
        });
      }
    } catch (err) {
      setMessage(err.response?.data?.message || t('failed_to_add_doctor'));
      setMessageType('error');
    }
  };

  return (
    <div className="admin-dashboard">
      <header>
        <h1>{t('admin_dashboard')}</h1>
      </header>
      
      <main>
        <div className="tabs">
          <button 
            className={activeTab === 'add-doctor' ? 'active' : ''}
            onClick={() => setActiveTab('add-doctor')}
          >
            {t('add_doctor')}
          </button>
          <button 
            className={activeTab === 'analytics' ? 'active' : ''}
            onClick={() => setActiveTab('analytics')}
          >
            {t('analytics')}
          </button>
          <button 
            className={activeTab === 'users' ? 'active' : ''}
            onClick={() => setActiveTab('users')}
          >
            {t('user_management')}
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'add-doctor' && (
            <div className="add-doctor-form">
              <h2>{t('add_new_doctor')}</h2>
              
              {message && (
                <div className={`message ${messageType}`}>
                  {message}
                </div>
              )}
              
              <form onSubmit={handleAddDoctor}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName">{t('first_name')}</label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={doctorData.firstName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="lastName">{t('last_name')}</label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={doctorData.lastName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">{t('email')}</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={doctorData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="phone">{t('phone')}</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={doctorData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="password">{t('password')}</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={doctorData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="dateOfBirth">{t('date_of_birth')}</label>
                    <input
                      type="date"
                      id="dateOfBirth"
                      name="dateOfBirth"
                      value={doctorData.dateOfBirth}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="gender">{t('gender')}</label>
                    <select
                      id="gender"
                      name="gender"
                      value={doctorData.gender}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">{t('select_gender')}</option>
                      <option value="male">{t('male')}</option>
                      <option value="female">{t('female')}</option>
                      <option value="other">{t('other')}</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="licenseNumber">{t('license_number')}</label>
                    <input
                      type="text"
                      id="licenseNumber"
                      name="licenseNumber"
                      value={doctorData.licenseNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="specialization">{t('specialization')}</label>
                    <input
                      type="text"
                      id="specialization"
                      name="specialization"
                      value={doctorData.specialization}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="yearsOfExperience">{t('years_of_experience')}</label>
                    <input
                      type="number"
                      id="yearsOfExperience"
                      name="yearsOfExperience"
                      value={doctorData.yearsOfExperience}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="consultationFee">{t('consultation_fee')}</label>
                    <input
                      type="number"
                      id="consultationFee"
                      name="consultationFee"
                      value={doctorData.consultationFee}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="medicalSchool">{t('medical_school')}</label>
                  <input
                    type="text"
                    id="medicalSchool"
                    name="medicalSchool"
                    value={doctorData.medicalSchool}
                    onChange={handleInputChange}
                  />
                </div>
                
                <button type="submit" className="submit-button">
                  {t('add_doctor')}
                </button>
              </form>
            </div>
          )}
          
          {activeTab === 'analytics' && (
            <div className="analytics">
              <h2>{t('analytics_dashboard')}</h2>
              <p>{t('analytics_features_here')}</p>
            </div>
          )}
          
          {activeTab === 'users' && (
            <div className="user-management">
              <h2>{t('user_management')}</h2>
              <p>{t('user_management_features_here')}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;