import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Debug middleware to log all requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Simple in-memory storage
let users = [];
let tasks = [];
let nextId = 1;

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Auth routes
app.post('/api/auth/register', (req, res) => {
  console.log('Register attempt:', req.body);
  
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  
  // Check if user exists
  if (users.find(user => user.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  // Create user (in real app, hash password)
  const user = {
    id: nextId++,
    name,
    email,
    password: password // In real app, hash this!
  };
  users.push(user);
  
  // Simple token (in real app, use JWT)
  const token = `token-${user.id}-${Date.now()}`;
  
  res.json({
    message: 'User created successfully',
    token,
    user: { id: user.id, name: user.name, email: user.email }
  });
});

app.post('/api/auth/login', (req, res) => {
  console.log('Login attempt:', req.body);
  
  const { email, password } = req.body;
  
  const user = users.find(user => user.email === email && user.password === password);
  
  if (!user) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  
  const token = `token-${user.id}-${Date.now()}`;
  
  res.json({
    message: 'Login successful',
    token,
    user: { id: user.id, name: user.name, email: user.email }
  });
});

// Mock auth middleware
const mockAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  // Extract user ID from token (simplified)
  const userId = parseInt(token.split('-')[1]);
  req.user = { userId };
  next();
};

// Profile routes
app.get('/api/profile', mockAuth, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ id: user.id, name: user.name, email: user.email });
});

// Tasks routes
app.get('/api/tasks', mockAuth, (req, res) => {
  const userTasks = tasks.filter(task => task.userId === req.user.userId);
  res.json(userTasks);
});

app.post('/api/tasks', mockAuth, (req, res) => {
  const task = {
    id: nextId++,
    userId: req.user.userId,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  res.json(task);
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
  console.log(`📊 Endpoints available:`);
  console.log(`   GET  /api/health`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/profile`);
  console.log(`   GET  /api/tasks`);
  console.log(`   POST /api/tasks`);
});