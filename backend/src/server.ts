import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-123';

app.use(cors());
app.use(express.json());

// Тестовый маршрут
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CRM Kadyev Lab работает!', timestamp: new Date() });
});

// Аутентификация
app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body;
  
  console.log('Login attempt:', { login });
  
  try {
    // Для демо: если логин admin и пароль admin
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
      
      return res.json({
        token,
        user: {
          id: 1,
          login: 'admin',
          fullName: 'Администратор',
          role: 'admin'
        }
      });
    }
    
    res.status(400).json({ error: 'Неверный логин или пароль' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить заказы
app.get('/api/orders', async (req, res) => {
  try {
    // Проверяем авторизацию через заголовок
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    const orders = await prisma.order.findMany({
      include: {
        clinic: {
          select: { name: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 20
    });
    
    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Ошибка при получении заказов' });
  }
});

// Создать тестовые данные
app.post('/api/setup', async (req, res) => {
  try {
    // Создаем администратора
    const admin = await prisma.employee.upsert({
      where: { login: 'admin' },
      update: {},
      create: {
        login: 'admin',
        passwordHash: 'demo',
        fullName: 'Администратор',
        role: 'admin',
        isActive: true
      }
    });
    
    // Создаем тестовую клинику
    const clinic = await prisma.clinic.upsert({
      where: { name: 'Тестовая клиника' },
      update: {},
      create: {
        name: 'Тестовая клиника',
        contactPerson: 'Иванов Иван',
        phone: '+7 999 123-45-67',
        email: 'test@clinic.ru'
      }
    });
    
    // Создаем тестовые заказы
    const orders = [];
    for (let i = 1; i <= 5; i++) {
      const order = await prisma.order.create({
        data: {
          orderNumber: `ORD-${Date.now()}-${i}`,
          clinicId: clinic.id,
          patientName: `Пациент ${i}`,
          patientPhone: `+7 999 000-00-0${i}`,
          deadline: new Date(Date.now() + 86400000 * i), // + i дней
          totalPrice: 10000 * i,
          status: i % 2 === 0 ? 'new' : 'in_progress',
          priority: i % 3,
          specialInstructions: `Тестовые инструкции для заказа ${i}`
        }
      });
      orders.push(order);
    }
    
    res.json({ 
      message: 'Настройка завершена',
      admin,
      clinic,
      ordersCount: orders.length
    });
  } catch (error) {
    console.error('Setup error:', error);
    res.status(500).json({ error: 'Ошибка настройки' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔑 Демо доступ: login: admin, password: admin`);
});
