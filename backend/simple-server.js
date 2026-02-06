const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 4000;
const JWT_SECRET = 'your-super-secret-jwt-key-change-in-production';

// Настройка подключения к PostgreSQL
const pool = new Pool({
  user: 'kadyev_admin',
  host: 'localhost',
  database: 'kadyevlab_pro',
  password: 'secure_password_123',
  port: 5432,
});

app.use(cors());
app.use(express.json());

// Проверка соединения с БД
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT version()');
    res.json({
      status: 'ok',
      message: 'CRM Kadyev Lab Pro работает!',
      database: 'connected',
      version: result.rows[0].version,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({
      status: 'warning',
      message: 'CRM работает, но БД не подключена',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Авторизация
app.post('/api/auth/login', (req, res) => {
  const { login, password } = req.body;
  
  console.log('🔐 Login attempt:', login);
  
  if (login === 'admin' && password === 'admin') {
    const token = jwt.sign(
      { 
        id: 1, 
        login: 'admin', 
        role: 'admin',
        fullName: 'Администратор'
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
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

// Получение заказов
app.get('/api/orders', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        o.id,
        o.order_number as "orderNumber",
        o.patient_name as "patientName",
        o.patient_phone as "patientPhone",
        o.total_price as "totalPrice",
        o.status,
        o.deadline,
        o.created_at as "createdAt",
        o.priority,
        c.name as clinic_name
      FROM orders o
      LEFT JOIN clinics c ON o.clinic_id = c.id
      ORDER BY o.created_at DESC
      LIMIT 20
    `);
    
    const orders = result.rows.map(row => ({
      id: row.id,
      orderNumber: row.orderNumber,
      patientName: row.patientName,
      patientPhone: row.patientPhone,
      clinic: row.clinic_name ? { name: row.clinic_name } : null,
      totalPrice: parseFloat(row.totalPrice),
      status: row.status,
      deadline: row.deadline,
      createdAt: row.createdAt,
      priority: row.priority
    }));
    
    res.json(orders);
  } catch (error) {
    console.error('Ошибка при получении заказов:', error);
    // Возвращаем тестовые данные если БД не готова
    res.json([
      {
        id: 1,
        orderNumber: 'ORD-001',
        patientName: 'Иванов Иван',
        patientPhone: '+7 999 111-22-33',
        clinic: { name: 'Тестовая клиника' },
        totalPrice: 15000,
        status: 'new',
        deadline: new Date(Date.now() + 172800000).toISOString(),
        createdAt: new Date().toISOString(),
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
        createdAt: new Date().toISOString(),
        priority: 1
      }
    ]);
  }
});

// Инициализация БД
app.post('/api/setup-db', async (req, res) => {
  try {
    console.log('🔄 Инициализация базы данных...');
    
    // Создаем таблицы
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clinics (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(50),
        email VARCHAR(100),
        address TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        login VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        role VARCHAR(20) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_number VARCHAR(50) UNIQUE NOT NULL,
        clinic_id INTEGER REFERENCES clinics(id) ON DELETE SET NULL,
        patient_name VARCHAR(200) NOT NULL,
        patient_phone VARCHAR(20),
        deadline TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        total_price DECIMAL(10,2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'new',
        priority INTEGER DEFAULT 0,
        special_instructions TEXT,
        created_by INTEGER,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Добавляем тестовые данные
    await pool.query(`
      INSERT INTO employees (login, password_hash, full_name, role, is_active) 
      VALUES ('admin', 'demo', 'Администратор', 'admin', true)
      ON CONFLICT (login) DO NOTHING;
    `);
    
    await pool.query(`
      INSERT INTO clinics (name, contact_person, phone, email) 
      VALUES ('Тестовая клиника', 'Иванов Иван', '+7 999 123-45-67', 'test@clinic.ru')
      ON CONFLICT (name) DO NOTHING;
    `);
    
    console.log('✅ База данных инициализирована');
    res.json({ success: true, message: 'База данных успешно инициализирована' });
  } catch (error) {
    console.error('❌ Ошибка инициализации:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`
  🚀 CRM Kadyev Lab Pro запущен!
  🔗 API: http://localhost:${PORT}
  📊 Health check: http://localhost:${PORT}/api/health
  🛠️  Инициализация БД: POST http://localhost:${PORT}/api/setup-db
  🔑 Демо доступ: login: admin, password: admin
  `);
});
