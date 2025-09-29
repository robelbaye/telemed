import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaUserMd, FaComments, FaHeart, FaVideo, FaClock, FaLock, FaMoneyBillWave, FaBrain, FaBone, FaEye, FaFemale, FaTooth, FaStethoscope, FaAllergies, FaTint, FaICursor, FaLungs, FaHouseUser, FaCalendarPlus, FaUserPlus, FaChild, FaBandAid, FaRestroom, FaAmbulance, FaUsers, FaStar } from 'react-icons/fa';
import { MdSecurity, MdOutlineVideoCall } from 'react-icons/md';
import { IoIosChatbubbles } from 'react-icons/io';

const Home = () => {
  const { t } = useTranslation();

  // Features data with attractive icons
  const features = [
    {
      title: t('instant_consultations'),
      description: t('connect_with_doctors_realtime'),
      icon: <IoIosChatbubbles className="text-4xl text-blue-500" />
    },
    {
      title: t('secure_payments'),
      description: t('pay_securely_chapa'),
      icon: <MdSecurity className="text-4xl text-green-500" />
    },
    {
      title: t('encrypted_video'),
      description: t('end_to_end_encrypted'),
      icon: <MdOutlineVideoCall className="text-4xl text-purple-500" />
    },
    {
      title: t('available_specialists'),
      description: t('consult_with_experts'),
      icon: <FaUserMd className="text-4xl text-indigo-500" />
    },
    {
      title: t('24_7_access'),
      description: t('healthcare_anytime'),
      icon: <FaClock className="text-4xl text-yellow-500" />
    },
    {
      title: t('affordable_care'),
      description: t('quality_healthcare'),
      icon: <FaMoneyBillWave className="text-4xl text-emerald-500" />
    }
  ];

  // Specializations data with attractive icons
  const specializations = [
    { name: t('general_medicine'), icon: <FaHouseUser className="text-3xl text-blue-500" /> },
    { name: t('pediatrics'), icon: <FaChild className="text-3xl text-pink-500" /> },
    { name: t('cardiology'), icon: <FaHeart className="text-3xl text-red-500" /> },
    { name: t('dermatology'), icon: <FaBandAid className="text-3xl text-orange-500" /> },
    { name: t('neurology'), icon: <FaBrain className="text-3xl text-purple-500" /> },
    { name: t('orthopedics'), icon: <FaBone className="text-3xl text-yellow-600" /> },
    { name: t('psychiatry'), icon: <FaBrain className="text-3xl text-indigo-500" /> },
    { name: t('ophthalmology'), icon: <FaEye className="text-3xl text-green-500" /> },
    { name: t('gynecology'), icon: <FaFemale className="text-3xl text-rose-500" /> },
    { name: t('dentistry'), icon: <FaTooth className="text-3xl text-blue-400" /> },
    { name: t('ent'), icon: <FaStethoscope className="text-3xl text-teal-500" /> },
    { name: t('endocrinology'), icon: <FaAllergies className="text-3xl text-pink-400" /> },
    { name: t('gastroenterology'), icon: <FaStethoscope className="text-3xl text-amber-500" /> },
    { name: t('hematology'), icon: <FaTint className="text-3xl text-red-400" /> },
    { name: t('nephrology'), icon: <FaICursor className="text-3xl text-emerald-500" /> },
    { name: t('pulmonology'), icon: <FaLungs className="text-3xl text-cyan-500" /> },
    { name: t('rheumatology'), icon: <FaBone className="text-3xl text-amber-600" /> },
    { name: t('urology'), icon: <FaRestroom className="text-3xl text-blue-600" /> },
    { name: t('emergency_medicine'), icon: <FaAmbulance className="text-3xl text-red-600" /> },
    { name: t('family_medicine'), icon: <FaUsers className="text-3xl text-indigo-400" /> }
  ];

  return (
    <div className="home">
      <header className="header-section">
        <div className="header-overlay"></div>
        <div className="header-content container">
          <h1 className="header-title">{t('telemed_platform')}</h1>
          <p className="header-subtitle">{t('connect_with_doctors')}</p>
          <nav className="header-nav">
            <Link to="/login" className="nav-link nav-link-secondary">
              <FaUserMd className="nav-icon" /> {t('login')}
            </Link>
            <Link to="/register" className="nav-link nav-link-primary">
              <FaUserPlus className="nav-icon" /> {t('register')}
            </Link>
          </nav>
        </div>
      </header>
      
      <main className="main-content">
        {/* Enhanced Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-text">
              <h2 className="hero-title">{t('get_instant_consultations')}</h2>
              <p className="hero-description">{t('connect_with_doctors_realtime')}</p>
              <Link to="/instant-call" className="hero-button">
                <FaCalendarPlus className="button-icon" /> {t('start_instant_call')}
              </Link>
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
        
        {/* Enhanced Features Section */}
        <section className="features-section">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-container">
                <IoIosChatbubbles className="feature-icon text-blue-500" />
              </div>
              <h3 className="feature-title">{t('instant_consultations')}</h3>
              <p className="feature-description">{t('connect_with_doctors_realtime')}</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-container">
                <MdSecurity className="feature-icon text-green-500" />
              </div>
              <h3 className="feature-title">{t('secure_payments')}</h3>
              <p className="feature-description">{t('pay_securely_chapa')}</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-container">
                <MdOutlineVideoCall className="feature-icon text-purple-500" />
              </div>
              <h3 className="feature-title">{t('encrypted_video')}</h3>
              <p className="feature-description">{t('end_to_end_encrypted')}</p>
            </div>
          </div>
        </section>
        
        {/* Specializations Section */}
        <section className="specializations-section">
          <h2 className="section-title">
            {t('our_medical_specializations')}
            <div className="title-underline"></div>
          </h2>
          <div className="specializations-grid">
            {specializations.map((specialization, index) => (
              <div key={index} className="specialization-card">
                <div className="specialization-icon-container">
                  {specialization.icon}
                </div>
                <h3 className="specialization-name">{specialization.name}</h3>
              </div>
            ))}
          </div>
        </section>
        
        {/* Comprehensive Features */}
        <section className="comprehensive-section">
          <h2 className="section-title">
            {t('why_choose_telemed')}
            <div className="title-underline"></div>
          </h2>
          <div className="comprehensive-grid">
            {features.map((feature, index) => (
              <div key={index} className="comprehensive-card">
                <div className="comprehensive-icon-container">
                  {feature.icon}
                </div>
                <h3 className="comprehensive-title">{feature.title}</h3>
                <p className="comprehensive-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-overlay"></div>
          <div className="cta-content">
            <h2 className="cta-title">{t('ready_to_get_started')}</h2>
            <p className="cta-subtitle">{t('join_telemed_today')}</p>
            <div className="cta-buttons">
              <Link to="/register" className="cta-button cta-button-primary">
                <FaUserPlus className="button-icon" /> {t('sign_up')}
              </Link>
              <Link to="/login" className="cta-button cta-button-secondary">
                <FaUserMd className="button-icon" /> {t('login')}
              </Link>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="footer-section">
        <p>{t('copyright')}</p>
      </footer>
    </div>
  );
};

export default Home;