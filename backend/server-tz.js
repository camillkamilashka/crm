const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ========== ДАННЫЕ ПО ТЗ ==========

// 1. СПЕЦИАЛИСТЫ (как в ТЗ)
const employees = [
  { id: 1, login: 'islam', fullName: 'Ислам', role: 'cad', percentageCad: 15, percentagePaint: 10, isActive: true },
  { id: 2, login: 'atabek', fullName: 'Атабек', role: 'cad', percentageCad: 15, percentagePaint: 10, isActive: true },
  { id: 3, login: 'firdavsi', fullName: 'Фирдавси', role: 'cad', percentageCad: 15, percentagePaint: 10, isActive: true },
  { id: 4, login: 'sherali', fullName: 'Шерали', role: 'cad', percentageCad: 15, isActive: true },
  { id: 5, login: 'irina', fullName: 'Ирина', role: 'ceramist', percentageCeramic: 20, isActive: true },
  { id: 6, login: 'rustam', fullName: 'Рустам', role: 'ceramist', percentageCeramic: 25, isActive: true },
  { id: 7, login: 'damir', fullName: 'Дамир', role: 'plasterer', percentagePlaster: 0, isActive: true },
  { id: 8, login: 'muhammad', fullName: 'Мухаммад', role: 'painter', percentagePaint: 10, isActive: true },
  { id: 9, login: 'admin', fullName: 'Ханна', role: 'admin', isActive: true },
  { id: 10, login: 'director', fullName: 'Азиз', role: 'director', isActive: true }
];

// 2. КЛИНИКИ
const clinics = [
  { id: 1, name: 'Клиника Витован', contactPerson: 'Иванова Мария', phone: '+7 999 123-45-67', email: 'vitovan@mail.ru' },
  { id: 2, name: 'Стоматология Дента', contactPerson: 'Петров Алексей', phone: '+7 999 876-54-32', email: 'denta@mail.ru' },
  { id: 3, name: 'Дент Арт', contactPerson: 'Сидорова Анна', phone: '+7 999 555-44-33', email: 'dentart@mail.ru' },
  { id: 4, name: 'Элит Дент', contactPerson: 'Кузнецов Дмитрий', phone: '+7 999 777-88-99', email: 'elitdent@mail.ru' }
];

// 3. ВИДЫ РАБОТ (как в ТЗ)
const workTypes = [
  { id: 1, category: 'Цирконий', name: 'Циркон П.А.', basePrice: 9500, standardTimeHours: 48 },
  { id: 2, category: 'Цирконий', name: 'Циркон винт. фикс. П.А.', basePrice: 12000, standardTimeHours: 72 },
  { id: 3, category: 'Цирконий', name: 'Циркон на абатменте. П.А.', basePrice: 11000, standardTimeHours: 60 },
  { id: 4, category: 'Керамика', name: 'E.MAX полная анатомия', basePrice: 8000, standardTimeHours: 36 },
  { id: 5, category: 'Керамика', name: 'E.MAX с нанесением', basePrice: 9000, standardTimeHours: 48 },
  { id: 6, category: 'Металлокерамика', name: 'М.К. на культе', basePrice: 7000, standardTimeHours: 72 },
  { id: 7, category: 'Металлокерамика', name: 'М.К. винт. фикс.', basePrice: 8500, standardTimeHours: 96 },
  { id: 8, category: 'Металлокерамика', name: 'М.К. промежуточная часть', basePrice: 7500, standardTimeHours: 84 },
  { id: 9, category: 'Временные', name: 'Временная ПММА', basePrice: 3000, standardTimeHours: 24 },
  { id: 10, category: 'Временные', name: 'Временная ПММА на импл.', basePrice: 4000, standardTimeHours: 36 },
  { id: 11, category: 'Диагностика', name: 'Wax-Up', basePrice: 4000, standardTimeHours: 24 },
  { id: 12, category: 'Диагностика', name: 'Диагностические модели', basePrice: 2500, standardTimeHours: 12 },
  { id: 13, category: 'Вспомогательные', name: 'Индивидуальная ложка', basePrice: 2000, standardTimeHours: 6 },
  { id: 14, category: 'Вспомогательные', name: 'Вкладка Co-Cr', basePrice: 6000, standardTimeHours: 48 }
];

// 4. ЗАКАЗЫ с работами
let orders = [
  {
    id: 1,
    orderNumber: 'ORD-001245',
    clinicId: 1,
    patientName: 'Ращупкина',
    patientPhone: '+7 999 111-11-11',
    deadline: new Date(Date.now() + 86400000).toISOString(), // завтра
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    totalPrice: 22000,
    status: 'in_progress',
    priority: 3, // критичный
    specialInstructions: 'цвет на глаз Рустама',
    historyNotes: 'переделка по гарантии',
    technicalNotes: 'скан, антогонист пришел',
    generalComment: 'Срочно! Пациент уезжает',
    workItems: [
      { id: 1, workTypeId: 6, name: 'М.К. на импл.', quantity: 2, pricePerUnit: 9000, toothFormula: '11, 21', color: 'А2' },
      { id: 2, workTypeId: 6, name: 'М.К. на культе', quantity: 1, pricePerUnit: 4000, toothFormula: '12', color: 'А2' }
    ],
    productionStages: [
      { id: 1, stageName: 'plaster', stageOrder: 1, employeeId: 7, employeeName: 'Дамир', 
        status: 'done', plannedStart: '2024-06-12', plannedEnd: '2024-06-13', 
        actualStart: '2024-06-12', actualEnd: '2024-06-13' },
      { id: 2, stageName: 'cad', stageOrder: 2, employeeId: 1, employeeName: 'Ислам', 
        status: 'in_progress', plannedStart: '2024-06-13', plannedEnd: '2024-06-15',
        actualStart: '2024-06-13' },
      { id: 3, stageName: 'ceramic', stageOrder: 3, employeeId: 6, employeeName: 'Рустам', 
        status: 'waiting', plannedStart: '2024-06-15', plannedEnd: '2024-06-18' },
      { id: 4, stageName: 'paint', stageOrder: 4, employeeId: 8, employeeName: 'Мухаммад', 
        status: 'waiting', plannedStart: '2024-06-18', plannedEnd: '2024-06-19' },
      { id: 5, stageName: 'control', stageOrder: 5, employeeId: 9, employeeName: 'Ханна', 
        status: 'waiting', plannedStart: '2024-06-19', plannedEnd: '2024-06-19' }
    ]
  },
  {
    id: 2,
    orderNumber: 'ORD-001246',
    clinicId: 2,
    patientName: 'Щербина',
    patientPhone: '+7 999 222-22-22',
    deadline: new Date(Date.now() + 259200000).toISOString(), // через 3 дня
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    totalPrice: 18000,
    status: 'in_progress',
    priority: 0,
    workItems: [
      { id: 3, workTypeId: 4, name: 'E.MAX полная анатомия', quantity: 2, pricePerUnit: 9000, toothFormula: '31, 41', color: 'B1' }
    ],
    productionStages: [
      { id: 6, stageName: 'plaster', stageOrder: 1, employeeId: 7, employeeName: 'Дамир', 
        status: 'done', plannedStart: '2024-06-10', plannedEnd: '2024-06-11',
        actualStart: '2024-06-10', actualEnd: '2024-06-11' },
      { id: 7, stageName: 'cad', stageOrder: 2, employeeId: 2, employeeName: 'Атабек', 
        status: 'done', plannedStart: '2024-06-11', plannedEnd: '2024-06-13',
        actualStart: '2024-06-11', actualEnd: '2024-06-13' },
      { id: 8, stageName: 'ceramic', stageOrder: 3, employeeId: 5, employeeName: 'Ирина', 
        status: 'in_progress', plannedStart: '2024-06-13', plannedEnd: '2024-06-16',
        actualStart: '2024-06-13' }
    ]
  }
];

// 5. РАСЧЕТ ЗАРПЛАТ
let salaryCalculations = [
  { id: 1, orderId: 1, employeeId: 7, stageName: 'plaster', orderTotalPrice: 22000, 
    employeePercentage: 0, calculatedAmount: 0, calculationDate: '2024-06-13', isPaid: false },
  { id: 2, orderId: 2, employeeId: 7, stageName: 'plaster', orderTotalPrice: 18000,
    employeePercentage: 0, calculatedAmount: 0, calculationDate: '2024-06-11', isPaid: false }
];

// ========== API МАРШРУТЫ ==========

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'CRM Kadyev Lab Pro работает по ТЗ!',
    version: '4.0 - Идеальное',
    timestamp: new Date().toISOString()
  });
});

// Аутентификация
app.post('/api/auth/login', (req, res) => {
  const { login, password } = req.body;
  
  console.log('🔐 Вход:', login);
  
  const employee = employees.find(e => e.login === login);
  
  if (employee && password === 'admin') { // демо пароль
    const roleNames = {
      'admin': 'Администратор',
      'director': 'Директор', 
      'plasterer': 'Гипсовщик',
      'cad': 'CAD-специалист',
      'ceramist': 'Керамист',
      'painter': 'Мастер покраски'
    };
    
    res.json({
      token: 'tz-token-' + Date.now(),
      user: {
        id: employee.id,
        login: employee.login,
        fullName: employee.fullName,
        role: employee.role,
        roleName: roleNames[employee.role] || employee.role
      }
    });
  } else {
    res.status(401).json({ error: 'Неверный логин или пароль' });
  }
});

// Получить всех сотрудников
app.get('/api/employees', (req, res) => {
  res.json(employees);
});

// Получить клиники
app.get('/api/clinics', (req, res) => {
  res.json(clinics);
});

// Получить виды работ
app.get('/api/work-types', (req, res) => {
  res.json(workTypes);
});

// Получить все заказы
app.get('/api/orders', (req, res) => {
  const ordersWithDetails = orders.map(order => ({
    ...order,
    clinic: clinics.find(c => c.id === order.clinicId),
    totalWorkItems: order.workItems.length,
    currentStage: order.productionStages.find(s => s.status === 'in_progress') || 
                  order.productionStages.find(s => s.status === 'waiting')
  }));
  res.json(ordersWithDetails);
});

// Получить детали заказа
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (order) {
    res.json({
      ...order,
      clinic: clinics.find(c => c.id === order.clinicId)
    });
  } else {
    res.status(404).json({ error: 'Заказ не найден' });
  }
});

// Создать заказ
app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: orders.length + 1,
    orderNumber: `ORD-${(100000 + orders.length + 1).toString().substring(1)}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    status: 'new',
    // Автоматическое создание производственных этапов
    productionStages: [
      { id: Date.now() + 1, stageName: 'plaster', stageOrder: 1, status: 'waiting' },
      { id: Date.now() + 2, stageName: 'cad', stageOrder: 2, status: 'waiting' },
      { id: Date.now() + 3, stageName: 'ceramic', stageOrder: 3, status: 'waiting' },
      { id: Date.now() + 4, stageName: 'paint', stageOrder: 4, status: 'waiting' },
      { id: Date.now() + 5, stageName: 'control', stageOrder: 5, status: 'waiting' }
    ]
  };
  
  orders.unshift(newOrder);
  console.log('✅ Создан заказ:', newOrder.orderNumber);
  res.json(newOrder);
});

// Обновить этап производства
app.post('/api/production/start-stage', (req, res) => {
  const { orderId, stageName, employeeId } = req.body;
  
  const order = orders.find(o => o.id === orderId);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  
  const stage = order.productionStages.find(s => s.stageName === stageName);
  if (!stage) {
    return res.status(404).json({ error: 'Этап не найден' });
  }
  
  const employee = employees.find(e => e.id === employeeId);
  if (!employee) {
    return res.status(404).json({ error: 'Сотрудник не найден' });
  }
  
  // Обновляем этап
  stage.status = 'in_progress';
  stage.employeeId = employeeId;
  stage.employeeName = employee.fullName;
  stage.actualStart = new Date().toISOString();
  
  // Обновляем статус заказа
  if (order.status === 'new') {
    order.status = 'in_progress';
  }
  
  console.log(`✅ Этап ${stageName} начат сотрудником ${employee.fullName}`);
  res.json({ success: true, stage });
});

// Завершить этап
app.post('/api/production/finish-stage', (req, res) => {
  const { orderId, stageName, resultPhotoUrl, internalComment } = req.body;
  
  const order = orders.find(o => o.id === orderId);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  
  const stage = order.productionStages.find(s => s.stageName === stageName);
  if (!stage) {
    return res.status(404).json({ error: 'Этап не найден' });
  }
  
  // Завершаем текущий этап
  stage.status = 'done';
  stage.actualEnd = new Date().toISOString();
  stage.resultPhotoUrl = resultPhotoUrl;
  stage.internalComment = internalComment;
  
  // Автоматический расчет зарплаты
  const employee = employees.find(e => e.id === stage.employeeId);
  if (employee) {
    const percentageField = `percentage${stageName.charAt(0).toUpperCase() + stageName.slice(1)}`;
    const percentage = employee[percentageField] || 0;
    
    if (percentage > 0) {
      const salaryCalc = {
        id: salaryCalculations.length + 1,
        orderId,
        employeeId: stage.employeeId,
        stageName,
        orderTotalPrice: order.totalPrice,
        employeePercentage: percentage,
        calculatedAmount: order.totalPrice * (percentage / 100),
        calculationDate: new Date().toISOString().split('T')[0],
        isPaid: false
      };
      
      salaryCalculations.push(salaryCalc);
      console.log(`💰 Рассчитана зарплата: ${employee.fullName} - ${salaryCalc.calculatedAmount} руб.`);
    }
  }
  
  // Автоматически запускаем следующий этап если есть
  const nextStage = order.productionStages.find(s => s.stageOrder === stage.stageOrder + 1);
  if (nextStage) {
    nextStage.status = 'waiting';
  }
  
  // Если все этапы завершены
  const allStagesDone = order.productionStages.every(s => s.status === 'done');
  if (allStagesDone) {
    order.status = 'done';
    order.completedAt = new Date().toISOString();
  }
  
  console.log(`✅ Этап ${stageName} завершен`);
  res.json({ success: true, stage, orderStatus: order.status });
});

// Получить задачи для сотрудника
app.get('/api/production/my-tasks', (req, res) => {
  const employeeId = parseInt(req.query.employeeId);
  
  if (!employeeId) {
    return res.status(400).json({ error: 'Укажите employeeId' });
  }
  
  const employee = employees.find(e => e.id === employeeId);
  if (!employee) {
    return res.status(404).json({ error: 'Сотрудник не найден' });
  }
  
  // Находим задачи где сотрудник назначен на активный этап
  const tasks = [];
  orders.forEach(order => {
    order.productionStages.forEach(stage => {
      if (stage.employeeId === employeeId && stage.status === 'in_progress') {
        tasks.push({
          orderId: order.id,
          orderNumber: order.orderNumber,
          patientName: order.patientName,
          clinic: clinics.find(c => c.id === order.clinicId)?.name,
          stageName: stage.stageName,
          stageId: stage.id,
          deadline: order.deadline,
          priority: order.priority,
          specialInstructions: order.specialInstructions
        });
      }
    });
  });
  
  res.json({ employee, tasks });
});

// Получить расчет зарплат
app.get('/api/finance/salary', (req, res) => {
  const employeeId = req.query.employeeId ? parseInt(req.query.employeeId) : null;
  
  let filteredSalaries = salaryCalculations;
  if (employeeId) {
    filteredSalaries = salaryCalculations.filter(s => s.employeeId === employeeId);
  }
  
  // Добавляем информацию о сотрудниках и заказах
  const salariesWithDetails = filteredSalaries.map(salary => {
    const employee = employees.find(e => e.id === salary.employeeId);
    const order = orders.find(o => o.id === salary.orderId);
    
    return {
      ...salary,
      employeeName: employee?.fullName,
      orderNumber: order?.orderNumber,
      patientName: order?.patientName
    };
  });
  
  res.json(salariesWithDetails);
});

// Отметить выплату зарплаты
app.post('/api/finance/salary/pay', (req, res) => {
  const { salaryId, paymentMethod } = req.body;
  
  const salary = salaryCalculations.find(s => s.id === salaryId);
  if (!salary) {
    return res.status(404).json({ error: 'Расчет не найден' });
  }
  
  salary.isPaid = true;
  salary.paidDate = new Date().toISOString().split('T')[0];
  salary.paymentMethod = paymentMethod;
  
  console.log(`💰 Выплачена зарплата ID ${salaryId}`);
  res.json({ success: true, salary });
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`
  🚀 CRM Kadyev Lab Pro v4.0 (ИДЕАЛЬНОЕ)
  🔗 API: http://localhost:${PORT}
  
  📋 МОДУЛИ:
  📊 Health: http://localhost:${PORT}/api/health
  👥 Сотрудники: http://localhost:${PORT}/api/employees
  🏥 Клиники: http://localhost:${PORT}/api/clinics
  🔧 Виды работ: http://localhost:${PORT}/api/work-types
  📦 Заказы: http://localhost:${PORT}/api/orders
  
  🏭 ПРОИЗВОДСТВО:
  📋 Мои задачи: GET /api/production/my-tasks?employeeId=1
  ▶️ Начать этап: POST /api/production/start-stage
  ✅ Завершить этап: POST /api/production/finish-stage
  
  💰 ФИНАНСЫ:
  💸 Зарплаты: GET /api/finance/salary?employeeId=1
  💳 Выплатить: POST /api/finance/salary/pay
  
  🔑 ДЕМО ДОСТУП:
  👨‍💼 Директор: director / admin
  👩‍💼 Админ: admin / admin
  👨‍🔧 CAD: islam / admin
  👩‍🎨 Керамист: irina / admin
  
  👉 Открой http://localhost:3000 в браузере
  `);
});
