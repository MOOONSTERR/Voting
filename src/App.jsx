import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Maximize2, X, Info, Languages, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Admin from './Admin';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const API_URL = 'http://localhost:3001/api';

// Translations
const TRANSLATIONS = {
  zh: {
    title: '摄影作品投票',
    subtitle: '分享美，投票选出你最喜欢的瞬间。',
    remainingVotes: '剩余票数',
    totalLimit: '总票数限制',
    voteLimitAlert: '您已经投完 5 票了！',
    footerInfo: '每人限投 5 票，每张作品限投 1 票。',
    voteUnit: '票',
    voted: '已投票',
    voteBtn: '投他一票',
    votedCount: '人已投票',
    description: '这是一张美丽的摄影作品，捕捉了自然的独特魅力。',
    switchLang: 'English',
    admin: '管理后台'
  },
  en: {
    title: 'Photography Voting',
    subtitle: 'Share beauty, vote for your favorite moments.',
    remainingVotes: 'Votes Left',
    totalLimit: 'Total Limit',
    voteLimitAlert: "You've already used all 5 votes!",
    footerInfo: 'Limit 5 votes per person, 1 vote per work.',
    voteUnit: 'votes',
    voted: 'Voted',
    voteBtn: 'Vote Now',
    votedCount: 'voted',
    description: 'This is a beautiful photograph capturing the unique charm of nature.',
    switchLang: '中文',
    admin: 'Admin'
  }
};

const MAX_TOTAL_VOTES = 5;

function Countdown({ deadline }) {
  const [timeLeft, setTimeLeft] = useState({ days: '00', hours: '00', mins: '00', secs: '00' });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = deadline.getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft({ days: '00', hours: '00', mins: '00', secs: '00' });
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const format = (num) => String(num).padStart(2, '0');
      setTimeLeft({
        days: format(days),
        hours: format(hours),
        mins: format(minutes),
        secs: format(seconds)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  return (
    <div className="w-full bg-brand-blue py-6 mb-8 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-2 text-[40px] font-black text-white tracking-tight tabular-nums leading-none">
          <span>{timeLeft.days}</span>
          <span className="text-xl font-bold text-white/70 mr-2">Day</span>
          <span>{timeLeft.hours}</span>
          <span className="text-xl font-bold text-white/70 mr-2">Hr</span>
          <span>{timeLeft.mins}</span>
          <span className="text-xl font-bold text-white/70 mr-2">Min</span>
          <span>{timeLeft.secs}</span>
          <span className="text-xl font-bold text-white/70">s</span>
        </div>
        <span className="text-xs font-bold text-white/60 uppercase tracking-[0.3em]">
          to the deadline
        </span>
      </div>
    </div>
  );
}

function Home() {
  const [images, setImages] = useState([]);
  const [userVotedIds, setUserVotedIds] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [lang, setLang] = useState('zh');
  const [deadline, setDeadline] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  const [siteInfo, setSiteInfo] = useState({
    title: '',
    subtitle: ''
  });
  const [theme, setTheme] = useState({
    primaryColor: '#0071BC',
    secondaryColor: '#F58220',
    bgColor: '#f0f7ff',
    navColor: '#ffffff',
    textColor: '#1a1a1a'
  });

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    fetchImages();
    fetchSettings();
    const savedVotes = localStorage.getItem('userVotes');
    if (savedVotes) {
      setUserVotedIds(JSON.parse(savedVotes));
    }
    const savedLang = localStorage.getItem('appLang');
    if (savedLang && TRANSLATIONS[savedLang]) {
      setLang(savedLang);
    }
  }, []);

  const fetchImages = async () => {
    try {
      const res = await axios.get(`${API_URL}/images`);
      setImages(res.data);
    } catch (err) {
      console.error('Failed to fetch images');
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${API_URL}/settings`);
      if (res.data.deadline) {
        setDeadline(new Date(res.data.deadline));
      }
      // Use language specific title/subtitle from settings, or fallback to translations
      const currentLang = localStorage.getItem('appLang') || 'zh';
      setSiteInfo({
        title: currentLang === 'zh' ? res.data.siteTitleZh : res.data.siteTitleEn,
        subtitle: currentLang === 'zh' ? res.data.siteSubtitleZh : res.data.siteSubtitleEn
      });
      setTheme({
        primaryColor: res.data.primaryColor || '#0071BC',
        secondaryColor: res.data.secondaryColor || '#F58220',
        bgColor: res.data.bgColor || '#f0f7ff',
        navColor: res.data.navColor || '#ffffff',
        textColor: res.data.textColor || '#1a1a1a'
      });
    } catch (err) {
      console.error('Failed to fetch settings');
    }
  };

  useEffect(() => {
    // Re-fetch settings when language changes to get correct title/subtitle
    fetchSettings();
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('userVotes', JSON.stringify(userVotedIds));
  }, [userVotedIds]);

  useEffect(() => {
    localStorage.setItem('appLang', lang);
  }, [lang]);

  const toggleLang = () => {
    setLang(prev => prev === 'zh' ? 'en' : 'zh');
  };

  const handleVote = async (id) => {
    if (userVotedIds.includes(id)) {
      alert('您已经给这张照片投过票了');
      return;
    }

    if (userVotedIds.length < MAX_TOTAL_VOTES) {
      try {
        const res = await axios.post(`${API_URL}/vote/${id}`);
        setUserVotedIds(prev => [...prev, id]);
        setImages(prev => prev.map(img => img.id === id ? res.data : img));
      } catch (err) {
        alert('投票失败');
      }
    } else {
      alert(t.voteLimitAlert);
    }
  };

  const openModal = (image) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  const handleNext = () => {
    const currentIndex = images.findIndex(img => img.id === selectedImage.id);
    const nextIndex = (currentIndex + 1) % images.length;
    setSelectedImage(images[nextIndex]);
  };

  const handlePrev = () => {
    const currentIndex = images.findIndex(img => img.id === selectedImage.id);
    const prevIndex = (currentIndex - 1 + images.length) % images.length;
    setSelectedImage(images[prevIndex]);
  };

  return (
    <div className="min-h-screen bg-site text-site" style={{
      '--primary-color': theme.primaryColor,
      '--secondary-color': theme.secondaryColor,
      '--bg-color': theme.bgColor,
      '--nav-color': theme.navColor,
      '--text-color': theme.textColor,
    }}>
      {/* Countdown Timer */}
      <Countdown deadline={deadline} />

      <div className="p-4 md:p-8">
        {/* Header */}
        <header className="max-w-7xl mx-auto mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold tracking-tight text-brand-blue">{siteInfo.title || t.title}</h1>
            <p className="text-gray-500 dark:text-gray-400">{siteInfo.subtitle || t.subtitle}</p>
          </div>
          <div className="flex items-center gap-4 bg-nav dark:bg-gray-800 p-4 rounded-xl shadow-md border-2 border-brand-blue/20 dark:border-brand-blue/30">
            <div className="flex flex-col">
              <span className="text-xs text-brand-blue uppercase tracking-wider font-bold">{t.remainingVotes}</span>
              <span className="text-2xl font-black text-brand-blue">{MAX_TOTAL_VOTES - userVotedIds.length}</span>
            </div>
            <div className="w-px h-10 bg-brand-blue/20 dark:bg-brand-blue/40" />
            <div className="flex flex-col">
              <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold">{t.totalLimit}</span>
              <span className="text-2xl font-bold text-site dark:text-white">{MAX_TOTAL_VOTES}</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex items-center gap-2 text-sm font-medium text-brand-blue dark:text-brand-blue/80 bg-brand-blue/5 dark:bg-brand-blue/10 px-4 py-2 rounded-full border border-brand-blue/10">
              <Info size={16} className="text-brand-orange" />
              {t.footerInfo}
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={toggleLang}
                className="flex items-center gap-2 px-4 py-2 bg-nav dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium hover:opacity-80 transition-opacity"
              >
                <Languages size={18} />
                {t.switchLang}
              </button>
              <Link 
                to="/admin"
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white dark:bg-white dark:text-gray-900 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <Settings size={18} />
                {t.admin}
              </Link>
            </div>
          </div>
        </header>

        {/* Masonry Grid */}
        <main className="max-w-7xl mx-auto">
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            {images.map((image) => (
              <div key={image.id} className="break-inside-avoid">
                <ImageCard 
                  image={image} 
                  isVoted={userVotedIds.includes(image.id)}
                  onVote={() => handleVote(image.id)}
                  onExpand={() => openModal(image)}
                  t={t}
                />
              </div>
            ))}
          </div>
        </main>

        {/* Modal */}
        <AnimatePresence>
          {selectedImage && (
            <Modal 
              image={selectedImage} 
              isVoted={userVotedIds.includes(selectedImage.id)}
              onClose={closeModal} 
              onVote={() => handleVote(selectedImage.id)}
              onNext={handleNext}
              onPrev={handlePrev}
              t={t}
            />
          )}
        </AnimatePresence>

        {/* Instructions */}
        <footer className="max-w-7xl mx-auto mt-20 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-gray-500 dark:text-gray-400">
          <p className="flex items-center justify-center gap-2">
            <Info size={16} />
            {t.footerInfo}
          </p>
        </footer>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

function ImageCard({ image, isVoted, onVote, onExpand, t }) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group relative bg-nav dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700"
    >
      <div 
        className="relative aspect-auto cursor-zoom-in overflow-hidden"
        onClick={onExpand}
      >
        <img 
          src={image.url} 
          alt={image.title}
          className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Maximize2 className="text-white" size={32} />
        </div>
      </div>
      
      <div className="p-4 flex items-center justify-between">
        <div>
          <h3 className="font-medium text-site dark:text-white">{image.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{image.votes} {t.voteUnit}</p>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onVote();
          }}
          className={cn(
            "p-2.5 rounded-full transition-all duration-300",
            isVoted 
              ? "bg-brand-orange/10 text-brand-orange dark:bg-brand-orange/20" 
              : "bg-gray-50 text-gray-400 hover:bg-brand-orange/10 hover:text-brand-orange dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-brand-orange/20"
          )}
        >
          <Heart size={20} fill={isVoted ? "currentColor" : "none"} />
        </button>
      </div>
    </motion.div>
  );
}

function Modal({ image, isVoted, onClose, onVote, onNext, onPrev, t }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onPrev, onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative max-w-6xl w-full max-h-[90vh] md:max-h-[85vh] overflow-hidden bg-white dark:bg-gray-900 rounded-3xl shadow-2xl flex flex-col md:flex-row"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors backdrop-blur-md"
        >
          <X size={24} />
        </button>

        <div className="flex-1 bg-black flex items-center justify-center overflow-hidden relative group/image min-h-[40vh] md:min-h-0">
          <img 
            src={image.url} 
            key={image.id}
            alt={image.title}
            className="max-w-full max-h-full w-auto h-auto object-contain transition-all duration-500"
          />

          {/* Navigation Arrows */}
          <button 
            onClick={onPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/20 hover:bg-black/40 text-white rounded-full transition-all opacity-0 group-hover/image:opacity-100 backdrop-blur-sm"
          >
            <ChevronLeft size={32} />
          </button>
          <button 
            onClick={onNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/20 hover:bg-black/40 text-white rounded-full transition-all opacity-0 group-hover/image:opacity-100 backdrop-blur-sm"
          >
            <ChevronRight size={32} />
          </button>
        </div>
        
        <div className="p-6 md:p-8 md:w-80 flex flex-col justify-between bg-nav dark:bg-gray-900 shrink-0">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-site dark:text-white mb-2">{image.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 line-clamp-4 md:line-clamp-none">
              {image.description || t.description}
            </p>
            
            <div className="flex items-center gap-2 mb-8">
              <div className="h-2 w-2 rounded-full bg-brand-blue animate-pulse" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{image.votes} {t.votedCount}</span>
            </div>
          </div>

          <button 
            onClick={onVote}
            className={cn(
              "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-lg",
              isVoted 
                ? "bg-brand-orange text-white shadow-brand-orange/30" 
                : "bg-site/5 text-site hover:bg-brand-orange hover:text-white dark:bg-gray-800 dark:text-white dark:hover:bg-brand-orange"
            )}
          >
            <Heart size={20} fill={isVoted ? "currentColor" : "none"} />
            {isVoted ? t.voted : t.voteBtn}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default App;
