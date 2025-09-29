import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Select from 'react-select';
import { ToastProvider } from './contexts/ToastContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import InstantCall from './pages/InstantCall';
import VideoCall from './pages/VideoCall';
import './components/Toast.css';

// Language selector component
const LanguageSelector = () => {
  const { i18n, t } = useTranslation();

  // Define language options with translated labels
  const languageOptions = [
    { value: 'en', label: t('en', 'English') },
    { value: 'am', label: t('am', 'አማርኛ') },
    { value: 'ti', label: t('ti', 'ትግርኛ') },
    { value: 'om', label: t('om', 'Affan Oromoo') }
  ];

  const changeLanguage = (selectedOption) => {
    if (selectedOption) {
      i18n.changeLanguage(selectedOption.value);
    }
  };

  // Get current language option
  const currentLanguage = i18n.language || 'en';
  const currentOption = languageOptions.find(option => option.value === currentLanguage) || languageOptions[0];

  return (
    <div style={{ position: 'fixed', top: '1.25rem', right: '1.25rem', zIndex: 1000 }}>
      <Select
        options={languageOptions}
        onChange={changeLanguage}
        placeholder={t('select_language', 'Select Language')}
        className="language-select"
        value={currentOption}
        isSearchable={true}
        aria-label={t('select_language', 'Select Language')}
        styles={{
          control: (provided) => ({
            ...provided,
            borderRadius: '8px',
            border: '1px solid #ddd',
            background: 'white',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            width: '180px'
          }),
          menu: (provided) => ({
            ...provided,
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          })
        }}
      />
    </div>
  );
};

function App() {
  return (
    <ToastProvider>
      <Router>
        <div className="App">
          <LanguageSelector />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/instant-call" element={<InstantCall />} />
            <Route path="/video-call/:roomId" element={<VideoCall />} />
          </Routes>
        </div>
      </Router>
    </ToastProvider>
  );
}

export default App;