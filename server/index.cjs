const express = require('express');
const cors = require('cors');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;
const SECRET_KEY = 'your-voting-app-secret-key';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Mock Database
const DB_PATH = path.join(__dirname, 'db.json');
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ 
    images: [], 
    admin: { username: 'admin', password: 'admin' },
    settings: { 
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      siteTitleZh: '摄影作品投票',
      siteSubtitleZh: '分享美，投票选出你最喜欢的瞬间。',
      siteTitleEn: 'Photography Voting',
      siteSubtitleEn: 'Share beauty, vote for your favorite moments.',
      primaryColor: '#0071BC',
      secondaryColor: '#F58220',
      bgColor: '#f0f7ff',
      navColor: '#ffffff',
      textColor: '#1a1a1a'
    }
  }));
}

const getDB = () => {
  const db = JSON.parse(fs.readFileSync(DB_PATH));
  // Migration: Add settings if missing or incomplete
  if (!db.settings) {
    db.settings = { 
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      siteTitleZh: '摄影作品投票',
      siteSubtitleZh: '分享美，投票选出你最喜欢的瞬间。',
      siteTitleEn: 'Photography Voting',
      siteSubtitleEn: 'Share beauty, vote for your favorite moments.',
      primaryColor: '#0071BC',
      secondaryColor: '#F58220',
      bgColor: '#f0f7ff',
      navColor: '#ffffff',
      textColor: '#1a1a1a'
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } else if (!db.settings.primaryColor) {
    db.settings = {
      ...db.settings,
      primaryColor: '#0071BC',
      secondaryColor: '#F58220',
      bgColor: '#f0f7ff',
      navColor: '#ffffff',
      textColor: '#1a1a1a'
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  }
  return db;
};
const saveDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

// Auth Middleware
const auth = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: 'Forbidden' });
    req.user = user;
    next();
  });
};

// Routes
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const db = getDB();
  if (username === db.admin.username && password === db.admin.password) {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '24h' });
    return res.json({ token });
  }
  res.status(401).json({ message: 'Invalid credentials' });
});

app.get('/api/images', (req, res) => {
  const db = getDB();
  res.json(db.images);
});

app.get('/api/settings', (req, res) => {
  const db = getDB();
  res.json(db.settings);
});

app.post('/api/settings', auth, (req, res) => {
  console.log('Saving settings:', req.body);
  const db = getDB();
  db.settings = { ...db.settings, ...req.body };
  saveDB(db);
  res.json(db.settings);
});

app.post('/api/admin/change-password', auth, (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const db = getDB();
  
  if (oldPassword !== db.admin.password) {
    return res.status(400).json({ message: 'Incorrect old password' });
  }
  
  db.admin.password = newPassword;
  saveDB(db);
  res.json({ message: 'Password updated successfully' });
});

// Upload Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

app.post('/api/upload', auth, upload.array('photos'), (req, res) => {
  const db = getDB();
  const titles = Array.isArray(req.body.titles) ? req.body.titles : [req.body.titles];
  const descriptions = Array.isArray(req.body.descriptions) ? req.body.descriptions : [req.body.descriptions];
  
  const newImages = req.files.map((file, index) => ({
    id: Date.now() + Math.random(),
    url: `http://localhost:${PORT}/uploads/${file.filename}`,
    title: titles[index] || file.originalname.split('.')[0],
    description: descriptions[index] || '',
    votes: 0
  }));
  db.images.push(...newImages);
  saveDB(db);
  res.json({ message: 'Uploaded successfully', images: newImages });
});

app.patch('/api/images/:id', auth, (req, res) => {
  const db = getDB();
  const imageId = parseFloat(req.params.id);
  const imageIndex = db.images.findIndex(img => img.id === imageId);
  
  if (imageIndex !== -1) {
    db.images[imageIndex] = { ...db.images[imageIndex], ...req.body };
    saveDB(db);
    return res.json(db.images[imageIndex]);
  }
  res.status(404).json({ message: 'Image not found' });
});

app.delete('/api/images/:id', auth, (req, res) => {
  const db = getDB();
  const imageId = parseFloat(req.params.id);
  const imageToDelete = db.images.find(img => img.id === imageId);
  
  if (imageToDelete) {
    // Optional: Delete physical file
    const fileName = imageToDelete.url.split('/').pop();
    const filePath = path.join(uploadsDir, fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  db.images = db.images.filter(img => img.id !== imageId);
  saveDB(db);
  res.json({ message: 'Deleted successfully' });
});

app.post('/api/images/batch-delete', auth, (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ message: 'IDs must be an array' });
  
  const db = getDB();
  ids.forEach(id => {
    const imageToDelete = db.images.find(img => img.id === id);
    if (imageToDelete) {
      const fileName = imageToDelete.url.split('/').pop();
      const filePath = path.join(uploadsDir, fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  });

  db.images = db.images.filter(img => !ids.includes(img.id));
  saveDB(db);
  res.json({ message: 'Batch deleted successfully' });
});

app.post('/api/vote/:id', (req, res) => {
  const db = getDB();
  const img = db.images.find(i => i.id === parseFloat(req.params.id));
  if (img) {
    img.votes += 1;
    saveDB(db);
    return res.json(img);
  }
  res.status(404).json({ message: 'Image not found' });
});

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
