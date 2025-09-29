import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Select from 'react-select';
import { useTranslation } from 'react-i18next';
import { useToast } from '../contexts/ToastContext';
import { FaUserMd, FaHeart, FaStethoscope, FaChild, FaEye, FaFemale, FaTooth, FaBrain, FaBone, FaLungs, FaUsers, FaAmbulance, FaBandAid, FaRestroom, FaTint, FaICursor, FaAllergies, FaCalendarPlus, FaStar, FaVideo } from 'react-icons/fa';

const InstantCall = () => {
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { showError, showSuccess, showWarning } = useToast();

  // Common medical specializations with translations and icons
  const specializations = [
    { value: 'General Medicine', label: '🩺 ' + t('general_medicine'), icon: <FaStethoscope className="text-3xl text-blue-500" /> },
    { value: 'Pediatrics', label: '👶 ' + t('pediatrics'), icon: <FaChild className="text-3xl text-pink-500" /> },
    { value: 'Cardiology', label: '❤️ ' + t('cardiology'), icon: <FaHeart className="text-3xl text-red-500" /> },
    { value: 'Dermatology', label: '🩹 ' + t('dermatology'), icon: <FaBandAid className="text-3xl text-orange-500" /> },
    { value: 'Neurology', label: '🧠 ' + t('neurology'), icon: <FaBrain className="text-3xl text-purple-500" /> },
    { value: 'Orthopedics', label: '🦴 ' + t('orthopedics'), icon: <FaBone className="text-3xl text-yellow-600" /> },
    { value: 'Psychiatry', label: '🧠 ' + t('psychiatry'), icon: <FaBrain className="text-3xl text-indigo-500" /> },
    { value: 'Ophthalmology', label: '👁️ ' + t('ophthalmology'), icon: <FaEye className="text-3xl text-green-500" /> },
    { value: 'Gynecology', label: '👩 ' + t('gynecology'), icon: <FaFemale className="text-3xl text-rose-500" /> },
    { value: 'Dentistry', label: '🦷 ' + t('dentistry'), icon: <FaTooth className="text-3xl text-blue-400" /> },
    { value: 'ENT (Ear, Nose, Throat)', label: '👂 ' + t('ent'), icon: <FaStethoscope className="text-3xl text-teal-500" /> },
    { value: 'Endocrinology', label: '🦋 ' + t('endocrinology'), icon: <FaAllergies className="text-3xl text-pink-400" /> },
    { value: 'Gastroenterology', label: '🤢 ' + t('gastroenterology'), icon: <FaStethoscope className="text-3xl text-amber-500" /> },
    { value: 'Hematology', label: '💧 ' + t('hematology'), icon: <FaTint className="text-3xl text-red-400" /> },
    { value: 'Nephrology', label: '🩺 ' + t('nephrology'), icon: <FaICursor className="text-3xl text-emerald-500" /> },
    { value: 'Pulmonology', label: '🌬️ ' + t('pulmonology'), icon: <FaLungs className="text-3xl text-cyan-500" /> },
    { value: 'Rheumatology', label: '🦴 ' + t('rheumatology'), icon: <FaBone className="text-3xl text-amber-600" /> },
    { value: 'Urology', label: '🩺 ' + t('urology'), icon: <FaRestroom className="text-3xl text-blue-600" /> },
    { value: 'Emergency Medicine', label: '🚨 ' + t('emergency_medicine'), icon: <FaAmbulance className="text-3xl text-red-600" /> },
    { value: 'Family Medicine', label: '👨‍👩‍👧‍👦 ' + t('family_medicine'), icon: <FaUsers className="text-3xl text-indigo-400" /> }
  ];

  useEffect(() => {
    if (specialization) {
      fetchAvailableDoctors();
    }
  }, [specialization]);

  const fetchAvailableDoctors = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/instant-call/available-doctors', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          specialization: specialization || undefined
        }
      });
      
      if (response.data.success) {
        setAvailableDoctors(response.data.data.doctors);
        if (response.data.data.doctors.length === 0) {
          showWarning(t('no_doctors_available'));
        }
      }
    } catch (err) {
      console.error('Failed to fetch available doctors', err);
      showError(t('failed_to_fetch_doctors'));
    }
  };

  const handleRequestCall = async () => {
    if (!specialization) {
      showError(t('please_select_specialization'));
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/instant-call/request', {
        doctorId: selectedDoctor || undefined,
        specialization: specialization || undefined
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        showSuccess(t('call_request_successful'));
        // Redirect to payment URL
        window.location.href = response.data.data.paymentUrl;
      } else {
        showError(response.data.message || t('failed_to_request_call'));
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('failed_to_request_call');
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <header className="header-section">
        <div className="header-overlay"></div>
        <div className="header-content container">
          <h1 className="header-title">📞 {t('instant_call')}</h1>
          <p className="header-subtitle">👨‍⚕️ {t('connect_with_doctor')}</p>
        </div>
      </header>
      
      <main className="main-content">
        {/* Enhanced Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-text">
              <h2 className="hero-title">{t('get_instant_consultations')}</h2>
              <p className="hero-description">{t('connect_with_doctors_realtime')}</p>
            </div>
            <div className="hero-visual">
              <div className="visual-container">
                <div className="visual-bg"></div>
                <div className="visual-icon visual-icon-1">
                  <FaUserMd className="text-5xl text-blue-500" />
                </div>
                <div className="visual-icon visual-icon-2">
                  <FaVideo className="text-4xl text-green-500" />
                </div>
                <div className="visual-icon visual-icon-3">
                  <FaHeart className="text-4xl text-red-500" />
                </div>
                <div className="visual-icon visual-icon-4">
                  <FaStethoscope className="text-4xl text-purple-500" />
                </div>
                <div className="visual-icon visual-icon-5">
                  <FaLungs className="text-3xl text-cyan-500" />
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Specialization Selection */}
        <section className="specializations-section">
          <h2 className="section-title">
            {t('select_specialization')}
            <div className="title-underline"></div>
          </h2>
          <div className="call-form">
            <div className="form-group">
              <label htmlFor="specialization" className="feature-title">{t('specialization')} *</label>
              <Select
                id="specialization"
                options={specializations}
                onChange={(selectedOption) => setSpecialization(selectedOption ? selectedOption.value : '')}
                placeholder={t('select_specialization')}
                isClearable
                isSearchable
                required
                styles={{
                  control: (provided) => ({
                    ...provided,
                    borderRadius: '8px',
                    border: '1px solid #ddd',
                    background: 'white',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    padding: '0.5rem'
                  }),
                  menu: (provided) => ({
                    ...provided,
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                  })
                }}
              />
            </div>
            
            {availableDoctors.length > 0 && (
              <div className="form-group">
                <label htmlFor="doctor" className="feature-title">{t('select_doctor')}</label>
                <select
                  id="doctor"
                  value={selectedDoctor}
                  onChange={(e) => setSelectedDoctor(e.target.value)}
                  className="form-select"
                >
                  <option value="">{t('select_doctor_optional')}</option>
                  {availableDoctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      👨‍⚕️ {t('doctor_card_name', { firstName: doctor.first_name, lastName: doctor.last_name })} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <button 
              className="hero-button" 
              onClick={handleRequestCall}
              disabled={loading}
            >
              {loading ? '⏳ ' + t('processing') : '🚀 ' + t('start_instant_call_button')}
            </button>
          </div>
        </section>
        
        {/* Available Doctors */}
        <section className="comprehensive-section">
          <h2 className="section-title">
            {t('available_doctors')}
            <div className="title-underline"></div>
          </h2>
          {availableDoctors.length === 0 ? (
            <div className="feature-card">
              <div className="feature-icon-container">
                <FaUserMd className="feature-icon text-gray-500" />
              </div>
              <h3 className="feature-title">{t('no_doctors_available')}</h3>
              <p className="feature-description">{t('please_select_specialization')}</p>
            </div>
          ) : (
            <div className="comprehensive-grid">
              {availableDoctors.map((doctor) => (
                <div key={doctor.id} className="comprehensive-card">
                  <div className="comprehensive-icon-container">
                    <FaUserMd className="text-4xl text-blue-500" />
                  </div>
                  <h3 className="comprehensive-title">
                    {t('doctor_card_name', { firstName: doctor.first_name, lastName: doctor.last_name })}
                  </h3>
                  <p className="comprehensive-description"><strong>{t('specialization_label')}</strong> {doctor.specialization}</p>
                  <p className="comprehensive-description"><strong>{t('rating_label')}</strong> <span className="rating">{'★'.repeat(Math.floor(doctor.rating))}{'☆'.repeat(5 - Math.floor(doctor.rating))}</span> ({doctor.rating}/5)</p>
                  <p className="comprehensive-description"><strong>{t('fee_label')}</strong> ETB {doctor.consultation_fee}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      
      <footer className="footer-section">
        <p>{t('copyright')}</p>
      </footer>
    </div>
  );
};

export default InstantCall;