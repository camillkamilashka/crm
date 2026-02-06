const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let orders = [
  {
    id: 1,
    orderNumber: 'ORD-001',
    patientName: 'Иванов Иван',
    patientPhone: '+7 999 111-22-33',
    clinic: { id: 1, name: 'Тестовая клиника' },
    totalPrice: 15000,
    status: 'new',
    deadline: new Date(Date.now() + 172800000).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    priority: 0,
    workItems: [
      { id: 1, workType: 'Циркон П.А.', quantity: 1, price: 15000, toothFormula: '11, 12' }
    ]
  },
  {
    id: 2,
    orderNumber: 'ORD-002',
    patientName: 'Петров Петр',
    patientPhone: '+7 999 222-33-44',
    clinic: { id: 1, name: 'Тестовая клиника' },
    totalPrice: 20000,
    status: 'in_progress',
    deadline: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    priority: 1,
    workItems: [
      { id: 2, workType: 'E.MAX', quantity: 2, price: 10000, toothFormula: '21, 22' }
    ]
  }
];

let clinics = [
  { id: 1, name: 'Тестовая клиника', contactPerson: 'Иванов Иван', phone: '+7 999 123-45-67' },
  { id: 2, name: 'Клиника Витован', contactPerson: 'Петрова Мария', phone: '+7 999 876-54-32' },
  { id: 3, name: 'Стоматология Дента', contactPerson: 'Сидоров Алексей', phone: '+7 999 555-44-33' }
];

let workTypes = [
  { id: 1, category: 'Цирконий', name: 'Циркон П.А.', basePrice: 9500 },
  { id: 2, category: 'Цирконий', name: 'Циркон винт. фикс. П.А.', basePrice: 12000 },
  { id: 3, category: 'Керамика', name: 'E.MAX полная анатомия', basePrice: 8000 },
  { id: 4, category: 'Керамика', name: 'E.MAX с нанесением', basePrice: 9000 },
  { id: 5, category: 'Металлокерамика', name: 'М.К. на культе', basePrice: 7000 },
  { id: 6, category: 'Временные', name: 'Временная ПММА', basePrice: 3000 },
  { id: 7, category: 'Диагностика', name: 'Wax-Up', basePrice: 4000 }
];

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

// Get clinics
app.get('/api/clinics', (req, res) => {
  res.json(clinics);
});

// Get work types
app.get('/api/work-types', (req, res) => {
  res.json(workTypes);
});

// Get orders
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// Get single order
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Заказ не найден' });
  }
});

// Create order
app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: orders.length + 1,
    orderNumber: `ORD-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    status: 'new',
    clinic: clinics.find(c => c.id === req.body.clinicId) || { name: 'Не указана' }
  };
  
  orders.unshift(newOrder); // Добавляем в начало
  console.log('✅ Новый заказ создан:', newOrder.orderNumber);
  res.json(newOrder);
});

// Update order
app.put('/api/orders/:id', (req, res) => {
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (index !== -1) {
    orders[index] = { ...orders[index], ...req.body, updatedAt: new Date().toISOString() };
    res.json(orders[index]);
  } else {
    res.status(404).json({ error: 'Заказ не найден' });
  }
});

// Delete order
app.delete('/api/orders/:id', (req, res) => {
  const index = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (index !== -1) {
    orders.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Заказ не найден' });
  }
});

// Get production stages
app.get('/api/production-stages', (req, res) => {
  const stages = [
    { id: 1, orderId: 1, stageName: 'Гипсовка', employee: 'Дамир', status: 'done', dates: '12.06 - 13.06' },
    { id: 2, orderId: 1, stageName: 'CAD/CAM', employee: 'Ислам', status: 'in_progress', dates: '13.06 - 15.06' },
    { id: 3, orderId: 1, stageName: 'Керамика', employee: 'Рустам', status: 'waiting', dates: '15.06 - 18.06' },
    { id: 4, orderId: 2, stageName: 'Гипсовка', employee: 'Дамир', status: 'done', dates: '10.06 - 11.06' },
    { id: 5, orderId: 2, stageName: 'CAD/CAM', employee: 'Ислам', status: 'done', dates: '11.06 - 13.06' }
  ];
  res.json(stages);
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`
  🚀 CRM Kadyev Lab Pro (полная версия) запущен!
  🔗 API: http://localhost:${PORT}
  📊 Health: http://localhost:${PORT}/api/health
  🏥 Клиники: http://localhost:${PORT}/api/clinics
  🔧 Виды работ: http://localhost:${PORT}/api/work-types
  📦 Заказы: http://localhost:${PORT}/api/orders
  
  🔑 Демо доступ: 
    - Логин: admin
    - Пароль: admin
  
  👉 Открой http://localhost:3000 в браузере
  `);
});
