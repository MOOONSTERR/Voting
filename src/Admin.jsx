import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LogOut, Upload, Trash2, Image as ImageIcon, BarChart3, ArrowUpDown, ArrowUp, ArrowDown, Languages, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const API_URL = 'http://localhost:3001/api';

// Translations
const TRANSLATIONS = {
  zh: {
    loginTitle: '管理员登录',
    username: '用户名',
    password: '密码',
    loginBtn: '登录',
    loginError: '登录失败，请检查用户名和密码',
    logoutBtn: '退出登录',
    adminPanel: '管理后台',
    uploadTab: '上传照片',
    reportTab: '票数统计',
    settingsTab: '系统设置',
    uploadTitle: '批量上传照片',
    namingMode: '命名模式：',
    manualMode: '编辑照片名称',
    autoMode: '自动编号照片',
    prefix: '前缀：',
    dropzone: '点击选择照片 或拖拽照片到这里',
    support: '支持 JPG, PNG (可多选)',
    uploading: '正在上传...',
    uploadSuccess: '上传成功',
    uploadError: '上传失败',
    reselect: '重新选择',
    startUpload: (count) => `开始上传 ${count} 张照片`,
    uploadedTitle: (count) => `已上传照片 (${count})`,
    deleteConfirm: '确定要删除这张照片吗？',
    deleteError: '删除失败',
    reportTitle: '照片票数排行',
    sortDesc: '票数从高到低',
    sortAsc: '票数从低到高',
    thPreview: '照片预览',
    thName: '名称',
    thVotes: '当前票数',
    thDesc: '描述',
    thAction: '操作',
    phName: '照片名称',
    phDesc: '照片描述...',
    voteUnit: '票',
    switchLang: 'English',
    autoPrefixDefault: '作品',
    batchDelete: '批量删除',
    selectedCount: (count) => `已选择 ${count} 张照片`,
    selectAll: '全选',
    deselectAll: '取消全选',
    deadlineLabel: '投票截止时间：',
    saveSettings: '保存设置',
    settingsSuccess: '设置已保存',
    settingsError: '设置保存失败',
    deadlineHint: '设置后前端倒计时将同步更新',
    changePasswordTitle: '修改管理员密码',
    oldPassword: '旧密码',
    newPassword: '新密码',
    confirmPassword: '确认新密码',
    passwordMismatch: '两次输入的密码不一致',
    passwordSuccess: '密码修改成功',
    passwordError: '密码修改失败',
    incorrectOldPassword: '旧密码错误',
    siteSettingsTitle: '网站内容设置',
    siteTitleLabel: '网站标题',
    siteSubtitleLabel: '网站副标题',
    zhVersion: '中文版',
    enVersion: '英文版',
    saveContent: '保存网站内容',
    themeSettingsTitle: '主题颜色设置',
    primaryColorLabel: '主色 (品牌色)',
    secondaryColorLabel: '副色 (辅助色)',
    bgColorLabel: '背景颜色',
    navColorLabel: '导航栏/容器背景',
    textColorLabel: '文字颜色',
    presetColors: '预设颜色',
    saveTheme: '保存主题'
  },
  en: {
    loginTitle: 'Admin Login',
    username: 'Username',
    password: 'Password',
    loginBtn: 'Login',
    loginError: 'Login failed, please check username and password',
    logoutBtn: 'Logout',
    adminPanel: 'Admin Panel',
    uploadTab: 'Upload',
    reportTab: 'Statistics',
    settingsTab: 'Settings',
    uploadTitle: 'Batch Upload Photos',
    namingMode: 'Naming Mode:',
    manualMode: 'Edit Names',
    autoMode: 'Auto Numbering',
    prefix: 'Prefix:',
    dropzone: 'Click to select or drag photos here',
    support: 'Supports JPG, PNG (Multi-select)',
    uploading: 'Uploading...',
    uploadSuccess: 'Uploaded successfully',
    uploadError: 'Upload failed',
    reselect: 'Reselect',
    startUpload: (count) => `Upload ${count} Photos`,
    uploadedTitle: (count) => `Uploaded Photos (${count})`,
    deleteConfirm: 'Are you sure you want to delete this photo?',
    deleteError: 'Delete failed',
    reportTitle: 'Photo Vote Rankings',
    sortDesc: 'High to Low',
    sortAsc: 'Low to High',
    thPreview: 'Preview',
    thName: 'Name',
    thVotes: 'Votes',
    thDesc: 'Description',
    thAction: 'Action',
    phName: 'Photo Name',
    phDesc: 'Photo description...',
    voteUnit: 'votes',
    switchLang: '中文',
    autoPrefixDefault: 'Work',
    batchDelete: 'Batch Delete',
    selectedCount: (count) => `${count} photos selected`,
    selectAll: 'Select All',
    deselectAll: 'Deselect All',
    deadlineLabel: 'Voting Deadline:',
    saveSettings: 'Save Settings',
    settingsSuccess: 'Settings saved',
    settingsError: 'Failed to save settings',
    deadlineHint: 'Countdown will sync automatically',
    changePasswordTitle: 'Change Admin Password',
    oldPassword: 'Old Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    passwordMismatch: 'Passwords do not match',
    passwordSuccess: 'Password updated successfully',
    passwordError: 'Failed to update password',
    incorrectOldPassword: 'Incorrect old password',
    siteSettingsTitle: 'Site Content Settings',
    siteTitleLabel: 'Site Title',
    siteSubtitleLabel: 'Site Subtitle',
    zhVersion: 'Chinese Version',
    enVersion: 'English Version',
    saveContent: 'Save Content',
    themeSettingsTitle: 'Theme Color Settings',
    primaryColorLabel: 'Primary Color',
    secondaryColorLabel: 'Secondary Color',
    bgColorLabel: 'Background Color',
    navColorLabel: 'Nav/Container Background',
    textColorLabel: 'Text Color',
    presetColors: 'Presets',
    saveTheme: 'Save Theme'
  }
};

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('adminToken'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadMode, setUploadMode] = useState('manual');
  const [lang, setLang] = useState('zh');
  const [autoPrefix, setAutoPrefix] = useState('作品');
  const [viewMode, setViewMode] = useState('upload');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedImageIds, setSelectedImageIds] = useState([]);
  const [deadline, setDeadline] = useState('');
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [siteSettings, setSiteSettings] = useState({
    siteTitleZh: '',
    siteSubtitleZh: '',
    siteTitleEn: '',
    siteSubtitleEn: ''
  });
  const [themeSettings, setThemeSettings] = useState({
    primaryColor: '#0071BC',
    secondaryColor: '#F58220',
    bgColor: '#f0f7ff',
    navColor: '#ffffff',
    textColor: '#1a1a1a'
  });

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (isLoggedIn) {
      fetchImages();
      fetchSettings();
    }
    const savedLang = localStorage.getItem('appLang');
    if (savedLang && TRANSLATIONS[savedLang]) {
      setLang(savedLang);
      if (savedLang === 'en') setAutoPrefix('Work');
    }
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('appLang', lang);
  }, [lang]);

  const toggleLang = () => {
    const newLang = lang === 'zh' ? 'en' : 'zh';
    setLang(newLang);
    setAutoPrefix(newLang === 'en' ? 'Work' : '作品');
  };

  const fetchImages = async () => {
    const res = await axios.get(`${API_URL}/images`);
    setImages(res.data);
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${API_URL}/settings`);
      if (res.data.deadline) {
        // Format ISO string to local datetime-local format (YYYY-MM-DDTHH:mm)
        const date = new Date(res.data.deadline);
        const tzOffset = date.getTimezoneOffset() * 60000;
        const localISOTime = new Date(date - tzOffset).toISOString().slice(0, 16);
        setDeadline(localISOTime);
      }
      setSiteSettings({
        siteTitleZh: res.data.siteTitleZh || '',
        siteSubtitleZh: res.data.siteSubtitleZh || '',
        siteTitleEn: res.data.siteTitleEn || '',
        siteSubtitleEn: res.data.siteSubtitleEn || ''
      });
      setThemeSettings({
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

  const handleSaveSettings = async () => {
    if (!deadline) {
      alert(lang === 'zh' ? '请选择截止时间' : 'Please select a deadline');
      return;
    }
    try {
      // Input value is in local time, convert to ISO UTC for storage
      const localDate = new Date(deadline);
      if (isNaN(localDate.getTime())) {
        alert(lang === 'zh' ? '无效的时间格式' : 'Invalid date format');
        return;
      }
      await axios.post(`${API_URL}/settings`, 
        { deadline: localDate.toISOString() },
        { headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      alert(t.settingsSuccess);
    } catch (err) {
      alert(t.settingsError);
    }
  };

  const handleSaveSiteContent = async () => {
    try {
      await axios.post(`${API_URL}/settings`, 
        { ...siteSettings },
        { headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      alert(t.settingsSuccess);
    } catch (err) {
      alert(t.settingsError);
    }
  };

  const handleSaveTheme = async () => {
    try {
      await axios.post(`${API_URL}/settings`, 
        { ...themeSettings },
        { headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      alert(t.settingsSuccess);
    } catch (err) {
      alert(t.settingsError);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert(t.passwordMismatch);
      return;
    }

    try {
      await axios.post(`${API_URL}/admin/change-password`, 
        { 
          oldPassword: passwordForm.oldPassword, 
          newPassword: passwordForm.newPassword 
        },
        { headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` } }
      );
      alert(t.passwordSuccess);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.response?.data?.message === 'Incorrect old password' 
        ? t.incorrectOldPassword 
        : t.passwordError;
      alert(msg);
    }
  };

  const handleUpdateImage = async (id, data) => {
    try {
      await axios.patch(`${API_URL}/images/${id}`, data, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      setImages(prev => prev.map(img => img.id === id ? { ...img, ...data } : img));
    } catch (err) {
      alert(t.deleteError); // Reusing error label for simplicity
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/login`, { username, password });
      localStorage.setItem('adminToken', res.data.token);
      setIsLoggedIn(true);
    } catch (err) {
      alert(t.loginError);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newSelectedFiles = files.map((file, index) => ({
      file,
      customName: file.name.split('.')[0],
      customDesc: '',
      preview: URL.createObjectURL(file)
    }));
    setSelectedFiles(newSelectedFiles);
  };

  const updateFileField = (index, field, value) => {
    const updated = [...selectedFiles];
    updated[index][field] = value;
    setSelectedFiles(updated);
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) return;

    const formData = new FormData();
    selectedFiles.forEach((item, index) => {
      formData.append('photos', item.file);
      const finalName = uploadMode === 'auto' 
        ? `${autoPrefix}-${String(index + 1).padStart(2, '0')}` 
        : item.customName;
      formData.append('titles', finalName);
      formData.append('descriptions', item.customDesc || '');
    });

    setUploading(true);
    try {
      await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      fetchImages();
      setSelectedFiles([]);
      alert(t.uploadSuccess);
    } catch (err) {
      alert(t.uploadError);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    try {
      await axios.delete(`${API_URL}/images/${id}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      fetchImages();
      setSelectedImageIds(prev => prev.filter(selectedId => selectedId !== id));
    } catch (err) {
      alert(t.deleteError);
    }
  };

  const handleBatchDelete = async () => {
    if (!window.confirm(t.deleteConfirm)) return;
    try {
      await axios.post(`${API_URL}/images/batch-delete`, { ids: selectedImageIds }, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });
      fetchImages();
      setSelectedImageIds([]);
    } catch (err) {
      alert(t.deleteError);
    }
  };

  const toggleSelectImage = (id) => {
    setSelectedImageIds(prev => 
      prev.includes(id) ? prev.filter(selectedId => selectedId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedImageIds.length === images.length) {
      setSelectedImageIds([]);
    } else {
      setSelectedImageIds(images.map(img => img.id));
    }
  };

  const sortedImages = [...images].sort((a, b) => {
    return sortOrder === 'desc' ? b.votes - a.votes : a.votes - b.votes;
  });

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-site text-site px-4" style={{
        '--primary-color': themeSettings.primaryColor,
        '--secondary-color': themeSettings.secondaryColor,
        '--bg-color': themeSettings.bgColor,
        '--nav-color': themeSettings.navColor,
        '--text-color': themeSettings.textColor,
      }}>
        <div className="w-full max-w-md flex justify-end mb-4">
          <button 
            onClick={toggleLang}
            className="flex items-center gap-2 px-4 py-2 bg-nav dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium hover:opacity-80 transition-opacity"
          >
            <Languages size={18} />
            {t.switchLang}
          </button>
        </div>
        <div className="max-w-md w-full space-y-8 bg-nav dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-center text-3xl font-extrabold text-brand-blue">{t.loginTitle}</h2>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="rounded-md shadow-sm space-y-4">
              <input
                type="text"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-700 placeholder-gray-500 text-site focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm dark:bg-gray-700 bg-site/5"
                placeholder={t.username}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                type="password"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-700 placeholder-gray-500 text-site focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm dark:bg-gray-700 bg-site/5"
                placeholder={t.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-brand-blue hover:bg-brand-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue transition-all"
            >
              {t.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-site text-site" style={{
      '--primary-color': themeSettings.primaryColor,
      '--secondary-color': themeSettings.secondaryColor,
      '--bg-color': themeSettings.bgColor,
      '--nav-color': themeSettings.navColor,
      '--text-color': themeSettings.textColor,
    }}>
      <nav className="bg-nav dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-8">
              <h1 className="text-xl font-bold text-brand-blue flex items-center gap-2">
                <ImageIcon /> {t.adminPanel}
              </h1>
              
              <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('upload')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
                    viewMode === 'upload' 
                      ? "bg-white dark:bg-gray-600 text-brand-blue shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                  )}
                >
                  <Upload size={16} /> {t.uploadTab}
                </button>
                <button
                  onClick={() => setViewMode('report')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
                    viewMode === 'report' 
                      ? "bg-white dark:bg-gray-600 text-brand-blue shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                  )}
                >
                  <BarChart3 size={16} /> {t.reportTab}
                </button>
                <button
                  onClick={() => setViewMode('settings')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
                    viewMode === 'settings' 
                      ? "bg-white dark:bg-gray-600 text-brand-blue shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                  )}
                >
                  <Settings size={16} /> {t.settingsTab}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={toggleLang}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <Languages size={18} />
                {t.switchLang}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <LogOut size={18} /> {t.logoutBtn}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        {/* 批量操作条 */}
        {images.length > 0 && (
          <div className={cn(
            "fixed bottom-8 left-1/2 -translate-x-1/2 z-40 transition-all duration-300",
            selectedImageIds.length > 0 ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0 pointer-events-none"
          )}>
            <div className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6">
              <span className="text-sm font-bold">{t.selectedCount(selectedImageIds.length)}</span>
              <div className="w-px h-6 bg-white/20 dark:bg-gray-200" />
              <button
                onClick={handleBatchDelete}
                className="flex items-center gap-2 text-sm font-bold text-red-400 hover:text-red-300 dark:text-red-600 dark:hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} /> {t.batchDelete}
              </button>
            </div>
          </div>
        )}

        {viewMode === 'upload' ? (
          <>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 mb-8">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Upload size={20} className="text-brand-blue" /> {t.uploadTitle}
              </h2>

              <div className="flex flex-col gap-6">
                {/* 模式选择 */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t.namingMode}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setUploadMode('manual')}
                      className={cn(
                        "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                        uploadMode === 'manual' 
                          ? "bg-brand-blue text-white shadow-md" 
                          : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                      )}
                    >
                      {t.manualMode}
                    </button>
                    <button
                      onClick={() => setUploadMode('auto')}
                      className={cn(
                        "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                        uploadMode === 'auto' 
                          ? "bg-brand-blue text-white shadow-md" 
                          : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                      )}
                    >
                      {t.autoMode}
                    </button>
                  </div>
                  
                  {uploadMode === 'auto' && (
                    <div className="flex items-center gap-2 ml-4">
                      <span className="text-sm text-gray-500">{t.prefix}</span>
                      <input
                        type="text"
                        value={autoPrefix}
                        onChange={(e) => setAutoPrefix(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                      />
                    </div>
                  )}
                </div>

                {/* 上传区域 */}
                {!selectedFiles.length ? (
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-10 h-10 mb-3 text-brand-blue" />
                        <p className="mb-2 text-sm text-gray-500 dark:text-gray-400 px-4 text-center">
                          <span className="font-bold">{t.dropzone.split(' ')[0]}</span> {t.dropzone.split(' ').slice(1).join(' ')}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{t.support}</p>
                      </div>
                      <input type="file" className="hidden" multiple onChange={handleFileChange} disabled={uploading} />
                    </label>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedFiles.map((item, index) => (
                        <div key={index} className="flex flex-col gap-3 bg-gray-50 dark:bg-gray-700/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                          <div className="flex items-center gap-4">
                            <img src={item.preview} className="w-20 h-20 object-cover rounded-lg" alt="" />
                            <div className="flex-1">
                              <input
                                type="text"
                                disabled={uploadMode === 'auto'}
                                value={uploadMode === 'auto' ? `${autoPrefix}-${String(index + 1).padStart(2, '0')}` : item.customName}
                                onChange={(e) => updateFileField(index, 'customName', e.target.value)}
                                placeholder={t.phName}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-blue/50 disabled:opacity-50 mb-2"
                              />
                              <textarea
                                value={item.customDesc}
                                onChange={(e) => updateFileField(index, 'customDesc', e.target.value)}
                                placeholder={t.phDesc}
                                rows={2}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex gap-3 justify-end mt-6">
                      <button
                        onClick={() => setSelectedFiles([])}
                        className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                      >
                        {t.reselect}
                      </button>
                      <button
                        onClick={handleUpload}
                        disabled={uploading}
                        className="px-8 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-blue hover:bg-brand-blue/90 shadow-lg shadow-brand-blue/30 disabled:opacity-50 transition-all"
                      >
                        {uploading ? t.uploading : t.startUpload(selectedFiles.length)}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t.uploadedTitle(images.length)}</h2>
                {images.length > 0 && (
                  <button
                    onClick={toggleSelectAll}
                    className="text-sm font-bold text-brand-blue hover:text-brand-blue/80 transition-colors"
                  >
                    {selectedImageIds.length === images.length ? t.deselectAll : t.selectAll}
                  </button>
                )}
              </div>
              <div className="p-8">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {images.map((img) => (
                    <div 
                      key={img.id} 
                      onClick={() => toggleSelectImage(img.id)}
                      className={cn(
                        "group relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer",
                        selectedImageIds.includes(img.id) ? "border-brand-blue" : "border-transparent"
                      )}
                    >
                      <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                      
                      {/* Checkbox Overlay */}
                      <div className={cn(
                        "absolute top-3 left-3 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all",
                        selectedImageIds.includes(img.id) 
                          ? "bg-brand-blue border-brand-blue text-white" 
                          : "bg-white/80 border-gray-300 opacity-0 group-hover:opacity-100"
                      )}>
                        {selectedImageIds.includes(img.id) && (
                          <div className="w-2 h-3 border-r-2 border-b-2 border-white rotate-45 mb-0.5" />
                        )}
                      </div>

                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(img.id);
                          }}
                          className="p-3 bg-white text-red-600 rounded-full hover:bg-red-50 transition-colors shadow-lg"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : viewMode === 'report' ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="text-brand-blue" /> {t.reportTitle}
              </h2>
              <button
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 transition-all"
              >
                {sortOrder === 'desc' ? <ArrowDown size={16} /> : <ArrowUp size={16} />}
                {sortOrder === 'desc' ? t.sortDesc : t.sortAsc}
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 text-left">
                    <th className="px-8 py-4 w-10">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue"
                        checked={images.length > 0 && selectedImageIds.length === images.length}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t.thPreview}</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t.thName}</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t.thDesc}</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t.thVotes}</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{t.thAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {sortedImages.map((img) => (
                    <tr 
                      key={img.id} 
                      className={cn(
                        "hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors cursor-pointer",
                        selectedImageIds.includes(img.id) && "bg-brand-blue/5 dark:bg-brand-blue/10"
                      )}
                      onClick={() => toggleSelectImage(img.id)}
                    >
                      <td className="px-8 py-4">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue"
                          checked={selectedImageIds.includes(img.id)}
                          readOnly
                        />
                      </td>
                      <td className="px-8 py-4">
                        <img src={img.url} alt={img.title} className="w-16 h-16 object-cover rounded-lg border border-gray-100" />
                      </td>
                      <td className="px-8 py-4">
                        <input
                          type="text"
                          value={img.title}
                          onClick={e => e.stopPropagation()}
                          onChange={(e) => handleUpdateImage(img.id, { title: e.target.value })}
                          className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-brand-blue focus:outline-none py-1 text-sm font-medium text-gray-900 dark:text-white"
                        />
                      </td>
                      <td className="px-8 py-4">
                        <textarea
                          value={img.description || ''}
                          onClick={e => e.stopPropagation()}
                          placeholder={t.phDesc}
                          rows={1}
                          onChange={(e) => handleUpdateImage(img.id, { description: e.target.value })}
                          className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-brand-blue focus:outline-none py-1 text-sm text-gray-500 dark:text-gray-400 resize-none overflow-hidden"
                        />
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-black text-brand-blue">{img.votes}</span>
                          <span className="text-xs text-gray-400">{t.voteUnit}</span>
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(img.id);
                          }}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 max-w-4xl mx-auto">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-2">
              <Settings className="text-brand-blue" /> {t.settingsTab}
            </h2>

            <div className="space-y-10">
              {/* 网站内容设置 */}
              <div className="space-y-6">
                <h3 className="text-sm font-black text-brand-blue uppercase tracking-widest flex items-center gap-2">
                  <ImageIcon size={16} /> {t.siteSettingsTitle}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* 中文版 */}
                  <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t.zhVersion}</span>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">{t.siteTitleLabel}</label>
                        <input
                          type="text"
                          value={siteSettings.siteTitleZh}
                          onChange={e => setSiteSettings({ ...siteSettings, siteTitleZh: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">{t.siteSubtitleLabel}</label>
                        <textarea
                          rows={2}
                          value={siteSettings.siteSubtitleZh}
                          onChange={e => setSiteSettings({ ...siteSettings, siteSubtitleZh: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 英文版 */}
                  <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t.enVersion}</span>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">{t.siteTitleLabel}</label>
                        <input
                          type="text"
                          value={siteSettings.siteTitleEn}
                          onChange={e => setSiteSettings({ ...siteSettings, siteTitleEn: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">{t.siteSubtitleLabel}</label>
                        <textarea
                          rows={2}
                          value={siteSettings.siteSubtitleEn}
                          onChange={e => setSiteSettings({ ...siteSettings, siteSubtitleEn: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveSiteContent}
                    className="px-8 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-blue hover:bg-brand-blue/90 shadow-lg shadow-brand-blue/30 transition-all"
                  >
                    {t.saveContent}
                  </button>
                </div>
              </div>

              {/* 主题颜色设置 */}
              <div className="space-y-6 border-t border-gray-100 dark:border-gray-700 pt-8">
                <h3 className="text-sm font-black text-brand-blue uppercase tracking-widest flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-brand-blue to-brand-orange" /> {t.themeSettingsTitle}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500">{t.primaryColorLabel}</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={themeSettings.primaryColor}
                        onChange={e => setThemeSettings({ ...themeSettings, primaryColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                      <input
                        type="text"
                        value={themeSettings.primaryColor}
                        onChange={e => setThemeSettings({ ...themeSettings, primaryColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500">{t.secondaryColorLabel}</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={themeSettings.secondaryColor}
                        onChange={e => setThemeSettings({ ...themeSettings, secondaryColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                      <input
                        type="text"
                        value={themeSettings.secondaryColor}
                        onChange={e => setThemeSettings({ ...themeSettings, secondaryColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500">{t.bgColorLabel}</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={themeSettings.bgColor}
                        onChange={e => setThemeSettings({ ...themeSettings, bgColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                      <input
                        type="text"
                        value={themeSettings.bgColor}
                        onChange={e => setThemeSettings({ ...themeSettings, bgColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500">{t.navColorLabel}</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={themeSettings.navColor}
                        onChange={e => setThemeSettings({ ...themeSettings, navColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                      <input
                        type="text"
                        value={themeSettings.navColor}
                        onChange={e => setThemeSettings({ ...themeSettings, navColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500">{t.textColorLabel}</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={themeSettings.textColor}
                        onChange={e => setThemeSettings({ ...themeSettings, textColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                      />
                      <input
                        type="text"
                        value={themeSettings.textColor}
                        onChange={e => setThemeSettings({ ...themeSettings, textColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* 预设颜色 */}
                <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t.presetColors}</span>
                  <div className="flex flex-wrap gap-4">
                    {[
                      { name: 'Steel Blue (Default)', primary: '#0071BC', secondary: '#F58220', bg: '#f0f7ff', nav: '#ffffff', text: '#1a1a1a' },
                      { name: 'Emerald Forest', primary: '#059669', secondary: '#FCD34D', bg: '#ecfdf5', nav: '#ffffff', text: '#064e3b' },
                      { name: 'Royal Purple', primary: '#7c3aed', secondary: '#fb7185', bg: '#f5f3ff', nav: '#ffffff', text: '#2e1065' },
                      { name: 'Sunset Rose', primary: '#e11d48', secondary: '#fbbf24', bg: '#fff1f2', nav: '#ffffff', text: '#4c0519' },
                      { name: 'Midnight Dark', primary: '#3b82f6', secondary: '#60a5fa', bg: '#0f172a', nav: '#1e293b', text: '#f8fafc' }
                    ].map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => setThemeSettings({
                          primaryColor: preset.primary,
                          secondaryColor: preset.secondary,
                          bgColor: preset.bg,
                          navColor: preset.nav,
                          textColor: preset.text
                        })}
                        className="group flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-white dark:hover:bg-gray-700 transition-all border border-transparent hover:border-gray-200 dark:hover:border-gray-600"
                      >
                        <div className="flex -space-x-2">
                          <div className="w-8 h-8 rounded-full border-2 border-white" style={{ backgroundColor: preset.primary }} />
                          <div className="w-8 h-8 rounded-full border-2 border-white" style={{ backgroundColor: preset.secondary }} />
                          <div className="w-8 h-8 rounded-full border-2 border-white" style={{ backgroundColor: preset.bg }} />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveTheme}
                    className="px-8 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-blue hover:bg-brand-blue/90 shadow-lg shadow-brand-blue/30 transition-all"
                  >
                    {t.saveTheme}
                  </button>
                </div>
              </div>

              <div className="space-y-4 border-t border-gray-100 dark:border-gray-700 pt-8">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                  {t.deadlineLabel}
                </label>
                <div className="flex flex-col gap-2">
                  <input
                    type="datetime-local"
                    value={deadline}
                    step="3600"
                    onChange={(e) => {
                      if (!e.target.value) {
                        setDeadline('');
                        return;
                      }
                      // Force to whole hour
                      const date = new Date(e.target.value);
                      if (isNaN(date.getTime())) return;
                      
                      date.setMinutes(0, 0, 0);
                      // Update local state with local time string
                      const tzOffset = date.getTimezoneOffset() * 60000;
                      const localISOTime = new Date(date - tzOffset).toISOString().slice(0, 16);
                      setDeadline(localISOTime);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-blue/50 transition-all"
                  />
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {t.deadlineHint}
                  </p>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleSaveSettings}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-white bg-brand-blue hover:bg-brand-blue/90 shadow-lg shadow-brand-blue/30 transition-all"
                >
                  {t.saveSettings}
                </button>
              </div>

              <div className="pt-8 border-t border-gray-100 dark:border-gray-700">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <LogOut className="text-brand-orange rotate-180" size={20} /> {t.changePasswordTitle}
                </h2>
                
                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.oldPassword}</label>
                    <input
                      type="password"
                      required
                      value={passwordForm.oldPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.newPassword}</label>
                    <input
                      type="password"
                      required
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.confirmPassword}</label>
                    <input
                      type="password"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full px-8 py-3 rounded-xl text-sm font-bold text-white bg-brand-orange hover:bg-brand-orange/90 shadow-lg shadow-brand-orange/30 transition-all"
                  >
                    {t.changePasswordTitle}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
