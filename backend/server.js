const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'CRM Kadyev Lab Pro работает!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Auth
app.post('/api/auth/login', (req, res) => {
  const { login, password } = req.body;
  
  console.log('🔐 Login attempt:', login);
  
  if (login === 'admin' && password === 'admin') {
    const token = 'demo-jwt-token-' + Date.now();
    
    res.json({
      token,
      user: {
        id: 1,
        login: 'admin',
        fullName: 'Администратор',
        role: 'admin'
      }
    });
  } else {
    res.status(401).json({ error: 'Неверный логин или пароль' });
  }
});

// Orders
app.get('/api/orders', (req, res) => {
  const orders = [
    {
      id: 1,
      orderNumber: 'ORD-001',
      patientName: 'Иванов Иван',
      patientPhone: '+7 999 111-22-33',
      clinic: { name: 'Тестовая клиника' },
      totalPrice: 15000,
      status: 'new',
      deadline: new Date(Date.now() + 172800000).toISOString(),
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      priority: 0
    },
    {
      id: 2,
      orderNumber: 'ORD-002',
      patientName: 'Петров Петр',
      patientPhone: '+7 999 222-33-44',
      clinic: { name: 'Тестовая клиника' },
      totalPrice: 20000,
      status: 'in_progress',
      deadline: new Date(Date.now() + 86400000).toISOString(),
      createdAt: new Date(Date.now() - 43200000).toISOString(),
      priority: 1
    },
    {
      id: 3,
      orderNumber: 'ORD-003',
      patientName: 'Сидорова Анна',
      patientPhone: '+7 999 333-44-55',
      clinic: { name: 'Тестовая клиника' },
      totalPrice: 18000,
      status: 'done',
      deadline: new Date(Date.now() - 86400000).toISOString(),
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      priority: 0
    }
  ];
  
  res.json(orders);
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`
  🚀 CRM Kadyev Lab Pro запущен!
  🔗 API: http://localhost:${PORT}
  📊 Health: http://localhost:${PORT}/api/health
  🔑 Демо доступ: 
    - Логин: admin
    - Пароль: admin
  
  👉 Открой http://localhost:3000 в браузере
  `);
});
