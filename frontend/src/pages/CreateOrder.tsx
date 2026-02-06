import React, { useState, useEffect } from 'react';
import { 
  Form, Input, InputNumber, Select, DatePicker, Button, 
  Card, Row, Col, Typography, Table, Space, message, 
  Steps, Divider, Tag, Modal, Upload, Alert
} from 'antd';
import { 
  PlusOutlined, MinusOutlined, SaveOutlined, 
  ArrowLeftOutlined, UserOutlined, PhoneOutlined,
  CalendarOutlined, UploadOutlined, DollarOutlined,
  ClockCircleOutlined, WarningOutlined, TeamOutlined,
  FireOutlined, CheckCircleOutlined, CloseCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Step } = Steps;
const { Option } = Select;
const { TextArea } = Input;

interface Clinic {
  id: number;
  name: string;
  contactPerson?: string;
  phone?: string;
}

interface WorkType {
  id: number;
  category: string;
  name: string;
  basePrice: number;
  standardTimeHours?: number;
}

interface Employee {
  id: number;
  login: string;
  fullName: string;
  role: string;
  phone?: string;
}

interface WorkItem {
  key: number;
  workTypeId?: number;
  workTypeName?: string;
  quantity: number;
  pricePerUnit: number;
  toothFormula?: string;
  color?: string;
  shadeGuide?: string;
  total: number;
}

interface StageAssignment {
  stageName: string;
  stageTitle: string;
  employeeId?: number;
  employeeName?: string;
  duration: number; // в днях
  plannedStartDate?: string;
  plannedEndDate?: string;
}

const CreateOrder: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [workItems, setWorkItems] = useState<WorkItem[]>([
    { key: 1, quantity: 1, pricePerUnit: 0, total: 0 }
  ]);
  const [currentStep, setCurrentStep] = useState(0);
  const [fileList, setFileList] = useState<any[]>([]);
  const [stageAssignments, setStageAssignments] = useState<StageAssignment[]>([
    { stageName: 'plaster', stageTitle: 'Гипсовка', duration: 1 },
    { stageName: 'cad', stageTitle: 'CAD/CAM', duration: 2 },
    { stageName: 'ceramic', stageTitle: 'Керамика', duration: 3 },
    { stageName: 'paint', stageTitle: 'Покраска', duration: 1 },
    { stageName: 'control', stageTitle: 'Контроль качества', duration: 0.5 }
  ]);
  const [calculatedDeadlines, setCalculatedDeadlines] = useState<any>({});

  useEffect(() => {
    fetchClinics();
    fetchWorkTypes();
    fetchAllEmployees();
  }, []);

  const fetchClinics = async () => {
    try {
      const response = await axios.get('/api/clinics');
      setClinics(response.data);
    } catch (error) {
      console.error('Ошибка загрузки клиник:', error);
      message.warning('Клиники не загружены');
    }
  };

  const fetchWorkTypes = async () => {
    try {
      const response = await axios.get('/api/work-types');
      setWorkTypes(response.data);
    } catch (error) {
      console.error('Ошибка загрузки видов работ:', error);
      message.warning('Виды работ не загружены');
    }
  };

  const fetchAllEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Ошибка загрузки сотрудников:', error);
    }
  };

  const fetchEmployeesByStage = async (stageName: string) => {
    try {
      const response = await axios.get(`/api/employees/by-stage/${stageName}`);
      return response.data;
    } catch (error) {
      console.error(`Ошибка загрузки сотрудников для этапа ${stageName}:`, error);
      return [];
    }
  };

  const handleAddWorkItem = () => {
    const newKey = workItems.length > 0 ? Math.max(...workItems.map(w => w.key)) + 1 : 1;
    setWorkItems([...workItems, { key: newKey, quantity: 1, pricePerUnit: 0, total: 0 }]);
  };

  const handleRemoveWorkItem = (key: number) => {
    if (workItems.length > 1) {
      setWorkItems(workItems.filter(item => item.key !== key));
    }
  };

  const handleWorkItemChange = (key: number, field: string, value: any) => {
    const updatedItems = workItems.map(item => {
      if (item.key === key) {
        const updatedItem = { ...item, [field]: value };
        
        if (field === 'quantity' || field === 'pricePerUnit') {
          updatedItem.total = updatedItem.quantity * updatedItem.pricePerUnit;
        }
        
        if (field === 'workTypeId') {
          const workType = workTypes.find(w => w.id === value);
          if (workType) {
            updatedItem.workTypeName = workType.name;
            updatedItem.pricePerUnit = workType.basePrice;
            updatedItem.total = updatedItem.quantity * workType.basePrice;
          }
        }
        
        return updatedItem;
      }
      return item;
    });
    
    setWorkItems(updatedItems);
  };

  const calculateTotal = () => {
    return workItems.reduce((sum, item) => sum + item.total, 0);
  };

  const handlePriorityChange = (priority: number) => {
    const deadline = calculateDeadline(priority);
    form.setFieldValue('deadline', deadline);
    updateStageDurations(priority);
  };

  const calculateDeadline = (priority: number) => {
    const baseDays = 7;
    const priorityMultiplier = [1, 0.8, 0.6, 0.4];
    const days = baseDays * (priorityMultiplier[priority] || 1);
    return dayjs().add(days, 'day');
  };

  const updateStageDurations = (priority: number) => {
    const multiplier = [1, 0.8, 0.6, 0.4][priority] || 1;
    
    const updatedStages = stageAssignments.map(stage => ({
      ...stage,
      duration: Math.max(0.5, Math.round(stage.duration * multiplier * 2) / 2) // округляем до 0.5 дня
    }));
    
    setStageAssignments(updatedStages);
  };

  const handleStageEmployeeChange = (stageName: string, employeeId: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    
    const updatedStages = stageAssignments.map(stage => {
      if (stage.stageName === stageName) {
        return {
          ...stage,
          employeeId: employeeId,
          employeeName: employee?.fullName
        };
      }
      return stage;
    });
    
    setStageAssignments(updatedStages);
  };

  const calculateStageDeadlines = () => {
    const deadline = form.getFieldValue('deadline');
    if (!deadline) return {};
    
    const deadlines: any = {};
    let currentDate = dayjs(deadline);
    
    // Идем от конца к началу
    [...stageAssignments].reverse().forEach(stage => {
      if (stage.duration > 0) {
        const startDate = currentDate.subtract(stage.duration, 'day');
        deadlines[stage.stageName] = {
          start: startDate.format('DD.MM.YYYY'),
          end: currentDate.format('DD.MM.YYYY'),
          duration: stage.duration
        };
        currentDate = startDate;
      }
    });
    
    setCalculatedDeadlines(deadlines);
    return deadlines;
  };

  const getEmployeesForStage = (stageName: string) => {
    const roleMap: Record<string, string[]> = {
      'plaster': ['plasterer'],
      'cad': ['cad'],
      'ceramic': ['ceramist'],
      'paint': ['painter'],
      'control': ['admin']
    };
    
    const roles = roleMap[stageName] || [];
    return employees.filter(emp => roles.includes(emp.role) && emp.isActive);
  };

  const getPriorityConfig = (priority: number) => {
    const configs = [
      { color: 'blue', text: '🟦 Обычный', desc: 'Стандартные сроки', multiplier: 1 },
      { color: 'gold', text: '🟨 Срочный', desc: '-20% от сроков', multiplier: 0.8 },
      { color: 'orange', text: '🟧 Очень срочный', desc: '-40% от сроков', multiplier: 0.6 },
      { color: 'red', text: '🟥 Критичный', desc: '-60% от сроков', multiplier: 0.4 }
    ];
    return configs[priority] || configs[0];
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      // Рассчитываем сроки для этапов
      const stageDeadlines = calculateStageDeadlines();
      
      // Подготавливаем данные по этапам
      const productionStages = stageAssignments.map(stage => {
        const deadline = stageDeadlines[stage.stageName];
        return {
          stageName: stage.stageName,
          employeeId: stage.employeeId,
          plannedStartDate: deadline?.start,
          plannedEndDate: deadline?.end,
          duration: stage.duration,
          status: 'waiting'
        };
      });

      const orderData = {
        ...values,
        deadline: values.deadline.format('YYYY-MM-DD'),
        clinicId: values.clinicId,
        totalPrice: calculateTotal(),
        workItems: workItems.map(item => ({
          workTypeId: item.workTypeId,
          workTypeName: item.workTypeName,
          quantity: item.quantity,
          pricePerUnit: item.pricePerUnit,
          toothFormula: item.toothFormula,
          color: item.color,
          shadeGuide: item.shadeGuide
        })),
        productionStages: productionStages
      };

      const token = localStorage.getItem('token');
      const response = await axios.post('/api/orders', orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      message.success('Заказ успешно создан!');
      
      // Показываем детали
      Modal.success({
        title: '🎉 Заказ создан успешно!',
        content: (
          <div>
            <p><strong>Номер заказа:</strong> {response.data.orderNumber}</p>
            <p><strong>Пациент:</strong> {values.patientName}</p>
            <p><strong>Клиника:</strong> {clinics.find(c => c.id === values.clinicId)?.name}</p>
            <p><strong>Сумма:</strong> {calculateTotal().toLocaleString()} ₽</p>
            <p><strong>Срок сдачи:</strong> {values.deadline.format('DD.MM.YYYY')}</p>
            <Divider />
            <Text strong>Назначенные мастера:</Text>
            {stageAssignments.map(stage => (
              <div key={stage.stageName} style={{ marginTop: 4 }}>
                {stage.stageTitle}: {stage.employeeName || 'Не назначен'}
              </div>
            ))}
          </div>
        ),
        onOk: () => navigate('/dashboard'),
        okText: 'На дашборд',
        width: 500
      });
      
    } catch (error: any) {
      message.error(error.response?.data?.error || 'Ошибка при создании заказа');
    } finally {
      setLoading(false);
    }
  };

  const workItemColumns = [
    {
      title: 'Вид работы',
      dataIndex: 'workTypeId',
      key: 'workTypeId',
      width: 200,
      render: (value: number, record: WorkItem) => (
        <Select
          style={{ width: '100%' }}
          placeholder="Выберите вид работы"
          value={value}
          onChange={(val) => handleWorkItemChange(record.key, 'workTypeId', val)}
          showSearch
          optionFilterProp="children"
        >
          {workTypes.map(type => (
            <Option key={type.id} value={type.id}>
              <div>
                <div><strong>{type.name}</strong></div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {type.category} • {type.basePrice.toLocaleString()} ₽
                  {type.standardTimeHours && ` • ${type.standardTimeHours}ч`}
                </div>
              </div>
            </Option>
          ))}
        </Select>
      ),
    },
    {
      title: 'Кол-во',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      render: (value: number, record: WorkItem) => (
        <InputNumber
          min={1}
          max={10}
          value={value}
          onChange={(val) => handleWorkItemChange(record.key, 'quantity', val || 1)}
          style={{ width: '70px' }}
        />
      ),
    },
    {
      title: 'Цена за шт.',
      dataIndex: 'pricePerUnit',
      key: 'pricePerUnit',
      width: 100,
      render: (value: number) => (
        <Text strong>{value.toLocaleString()} ₽</Text>
      ),
    },
    {
      title: 'Формула зубов',
      dataIndex: 'toothFormula',
      key: 'toothFormula',
      width: 120,
      render: (value: string, record: WorkItem) => (
        <Input
          placeholder="11, 12..."
          value={value}
          onChange={(e) => handleWorkItemChange(record.key, 'toothFormula', e.target.value)}
        />
      ),
    },
    {
      title: 'Цвет',
      dataIndex: 'color',
      key: 'color',
      width: 100,
      render: (value: string, record: WorkItem) => (
        <Input
          placeholder="A1, B2"
          value={value}
          onChange={(e) => handleWorkItemChange(record.key, 'color', e.target.value)}
        />
      ),
    },
    {
      title: 'Итого',
      dataIndex: 'total',
      key: 'total',
      width: 100,
      render: (value: number) => (
        <Text strong type="success">{value.toLocaleString()} ₽</Text>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      render: (_: any, record: WorkItem) => (
        <Button
          type="text"
          danger
          icon={<MinusOutlined />}
          onClick={() => handleRemoveWorkItem(record.key)}
          disabled={workItems.length === 1}
        />
      ),
    },
  ];

  const steps = [
    {
      title: 'Клиент и сроки',
      icon: <UserOutlined />,
      content: (
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Form.Item
              label="Клиника"
              name="clinicId"
              rules={[{ required: true, message: 'Выберите клинику' }]}
            >
              <Select 
                placeholder="Выберите клинику" 
                showSearch
                optionFilterProp="children"
              >
                {clinics.map(clinic => (
                  <Option key={clinic.id} value={clinic.id}>
                    <div>
                      <div><strong>{clinic.name}</strong></div>
                      {clinic.contactPerson && (
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {clinic.contactPerson} • {clinic.phone}
                        </div>
                      )}
                    </div>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          
          <Col span={12}>
            <Form.Item
              label="Приоритет"
              name="priority"
              initialValue={0}
            >
              <Select onChange={handlePriorityChange}>
                <Option value={0}>
                  <Tag color="blue">🟦 Обычный</Tag> Стандартные сроки
                </Option>
                <Option value={1}>
                  <Tag color="gold">🟨 Срочный</Tag> -20% от сроков
                </Option>
                <Option value={2}>
                  <Tag color="orange">🟧 Очень срочный</Tag> -40% от сроков
                </Option>
                <Option value={3}>
                  <Tag color="red">🟥 Критичный</Tag> -60% от сроков
                </Option>
              </Select>
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Срок сдачи"
              name="deadline"
              rules={[{ required: true, message: 'Выберите срок' }]}
            >
              <DatePicker 
                style={{ width: '100%' }}
                format="DD.MM.YYYY"
                disabledDate={(current) => current && current < dayjs().startOf('day')}
                suffixIcon={<CalendarOutlined />}
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Пациент"
              name="patientName"
              rules={[{ required: true, message: 'Введите имя пациента' }]}
            >
              <Input 
                prefix={<UserOutlined />}
                placeholder="Фамилия Имя Отчество"
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Телефон пациента"
              name="patientPhone"
            >
              <Input 
                prefix={<PhoneOutlined />}
                placeholder="+7 999 123-45-67"
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Дата рождения пациента"
              name="patientBirthDate"
            >
              <DatePicker 
                style={{ width: '100%' }}
                format="DD.MM.YYYY"
                placeholder="дд.мм.гггг"
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Card title="Комментарии (структурированные)" size="small">
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    label="Особые указания"
                    name="specialInstructions"
                  >
                    <TextArea 
                      rows={2}
                      placeholder="цвет на глаз Рустама, особые пожелания..."
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="История"
                    name="historyNotes"
                  >
                    <TextArea 
                      rows={2}
                      placeholder="переделка по гарантии, предыдущие работы..."
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="Тех. информация"
                    name="technicalNotes"
                  >
                    <TextArea 
                      rows={2}
                      placeholder="скан, антогонист пришел, снимки..."
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      title: 'Работы',
      icon: <DollarOutlined />,
      content: (
        <div>
          <Card 
            title="Добавление работ" 
            size="small"
            extra={
              <Button 
                type="dashed" 
                icon={<PlusOutlined />} 
                onClick={handleAddWorkItem}
              >
                Добавить работу
              </Button>
            }
          >
            <Table
              columns={workItemColumns}
              dataSource={workItems}
              rowKey="key"
              pagination={false}
              size="small"
              scroll={{ x: 800 }}
            />
          </Card>

          <Divider />

          <Card title="Дополнительные параметры работ" size="small">
            <Row gutter={16}>
              {workItems.map((item, index) => (
                <Col span={24} key={item.key} style={{ marginBottom: 16 }}>
                  <Text strong>Работа #{index + 1}: {item.workTypeName || 'Не выбрана'}</Text>
                  <Row gutter={8} style={{ marginTop: 8 }}>
                    <Col span={6}>
                      <Input
                        placeholder="Палитра (Vita, 3D-Master)"
                        value={item.shadeGuide}
                        onChange={(e) => handleWorkItemChange(item.key, 'shadeGuide', e.target.value)}
                        size="small"
                      />
                    </Col>
                    <Col span={6}>
                      <Input
                        placeholder="Доп. цветовые указания"
                        value={item.color}
                        onChange={(e) => handleWorkItemChange(item.key, 'color', e.target.value)}
                        size="small"
                      />
                    </Col>
                    <Col span={12}>
                      <Input
                        placeholder="Особые указания для этой работы"
                        size="small"
                      />
                    </Col>
                  </Row>
                </Col>
              ))}
            </Row>
          </Card>

          <Divider />

          <Card 
            style={{ 
              backgroundColor: '#f6ffed',
              border: '1px solid #b7eb8f'
            }}
          >
            <Row justify="space-between" align="middle">
              <Col>
                <Title level={4} style={{ margin: 0 }}>
                  <DollarOutlined /> Итого по заказу
                </Title>
                <Text type="secondary">
                  {workItems.length} работ • {workItems.reduce((sum, item) => sum + item.quantity, 0)} единиц
                </Text>
              </Col>
              <Col>
                <Title level={2} style={{ margin: 0, color: '#52c41a' }}>
                  {calculateTotal().toLocaleString()} ₽
                </Title>
              </Col>
            </Row>
          </Card>
        </div>
      ),
    },
    {
      title: 'Мастера и сроки',
      icon: <TeamOutlined />,
      content: (
        <div>
          <Card title="👥 Назначение мастеров на этапы" style={{ marginBottom: 16 }}>
            {stageAssignments.map((stage, index) => {
              const stageEmployees = getEmployeesForStage(stage.stageName);
              const priority = form.getFieldValue('priority') || 0;
              const config = getPriorityConfig(priority);
              
              return (
                <Card 
                  key={stage.stageName}
                  size="small" 
                  style={{ 
                    marginBottom: 12,
                    borderLeft: `4px solid ${config.color}`
                  }}
                >
                  <Row gutter={16} align="middle">
                    <Col span={4}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ 
                          width: 30, 
                          height: 30, 
                          borderRadius: '50%', 
                          backgroundColor: config.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 'bold',
                          margin: '0 auto'
                        }}>
                          {index + 1}
                        </div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {stage.duration} дн.
                        </Text>
                      </div>
                    </Col>
                    
                    <Col span={8}>
                      <div>
                        <Text strong>{stage.stageTitle}</Text>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          Длительность: {stage.duration} дня
                          {priority > 0 && (
                            <Tag color={config.color} size="small" style={{ marginLeft: 8 }}>
                              {config.desc}
                            </Tag>
                          )}
                        </div>
                      </div>
                    </Col>
                    
                    <Col span={12}>
                      <Select
                        placeholder={`Выберите мастера для ${stage.stageTitle}`}
                        style={{ width: '100%' }}
                        value={stage.employeeId}
                        onChange={(value) => handleStageEmployeeChange(stage.stageName, value)}
                        showSearch
                        optionFilterProp="children"
                      >
                        <Option value={0}>Не назначать (авто)</Option>
                        {stageEmployees.map(emp => (
                          <Option key={emp.id} value={emp.id}>
                            {emp.fullName} ({emp.role})
                          </Option>
                        ))}
                      </Select>
                      {stage.employeeId && (
                        <Text type="secondary" style={{ fontSize: '12px', marginTop: 4 }}>
                          Назначен: {stage.employeeName}
                        </Text>
                      )}
                    </Col>
                  </Row>
                </Card>
              );
            })}
          </Card>

          <Card title="📅 Расчет сроков этапов" style={{ marginBottom: 16 }}>
            <Button 
              type="primary" 
              onClick={calculateStageDeadlines}
              icon={<CalendarOutlined />}
              style={{ marginBottom: 16 }}
            >
              Рассчитать сроки этапов
            </Button>
            
            {Object.keys(calculatedDeadlines).length > 0 && (
              <div>
                <Alert
                  message="Сроки этапов рассчитаны"
                  description="На основе приоритета и даты сдачи"
                  type="success"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
                
                <Table
                  dataSource={stageAssignments.map(stage => {
                    const deadline = calculatedDeadlines[stage.stageName];
                    return {
                      key: stage.stageName,
                      stage: stage.stageTitle,
                      employee: stage.employeeName || 'Не назначен',
                      duration: `${stage.duration} дн.`,
                      startDate: deadline?.start || '—',
                      endDate: deadline?.end || '—'
                    };
                  })}
                  columns={[
                    { title: 'Этап', dataIndex: 'stage', key: 'stage' },
                    { title: 'Мастер', dataIndex: 'employee', key: 'employee' },
                    { title: 'Длительность', dataIndex: 'duration', key: 'duration' },
                    { title: 'Начало', dataIndex: 'startDate', key: 'startDate' },
                    { title: 'Завершение', dataIndex: 'endDate', key: 'endDate' }
                  ]}
                  pagination={false}
                  size="small"
                />
              </div>
            )}
          </Card>

          <Alert
            message="Важно!"
            description="При изменении приоритета автоматически пересчитываются сроки всех этапов. Критичные заказы имеют сокращенные сроки выполнения."
            type="warning"
            showIcon
          />
        </div>
      ),
    },
    {
      title: 'Подтверждение',
      icon: <CheckCircleOutlined />,
      content: (
        <div>
          <Card title="📋 Сводка заказа" style={{ marginBottom: 16 }}>
            <Row gutter={[16, 8]}>
              <Col span={12}>
                <Text strong>Клиника:</Text>
                <div style={{ fontSize: '16px', marginTop: 4 }}>
                  {clinics.find(c => c.id === form.getFieldValue('clinicId'))?.name || 'Не указана'}
                </div>
              </Col>
              <Col span={12}>
                <Text strong>Пациент:</Text>
                <div style={{ fontSize: '16px', marginTop: 4 }}>
                  {form.getFieldValue('patientName') || 'Не указан'}
                </div>
              </Col>
              <Col span={12}>
                <Text strong>Срок сдачи:</Text>
                <div style={{ fontSize: '16px', marginTop: 4 }}>
                  <CalendarOutlined /> {form.getFieldValue('deadline')?.format('DD.MM.YYYY') || 'Не указан'}
                </div>
              </Col>
              <Col span={12}>
                <Text strong>Приоритет:</Text>
                <div style={{ fontSize: '16px', marginTop: 4 }}>
                  {(() => {
                    const priority = form.getFieldValue('priority') || 0;
                    const config = getPriorityConfig(priority);
                    return (
                      <Tag color={config.color} style={{ fontSize: '14px' }}>
                        {config.text} {config.desc}
                      </Tag>
                    );
                  })()}
                </div>
              </Col>
            </Row>
          </Card>

          <Card title="🔧 Работы в заказе" style={{ marginBottom: 16 }}>
            <Table
              columns={[
                { title: 'Вид работы', dataIndex: 'workTypeName', key: 'workTypeName' },
                { title: 'Кол-во', dataIndex: 'quantity', key: 'quantity' },
                { title: 'Цена за шт.', dataIndex: 'pricePerUnit', key: 'pricePerUnit', 
                  render: (val) => `${val.toLocaleString()} ₽` },
                { title: 'Формула', dataIndex: 'toothFormula', key: 'toothFormula' },
                { title: 'Цвет', dataIndex: 'color', key: 'color' },
                { title: 'Итого', dataIndex: 'total', key: 'total',
                  render: (val) => <Text strong type="success">{val.toLocaleString()} ₽</Text> },
              ]}
              dataSource={workItems}
              rowKey="key"
              pagination={false}
              size="small"
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={4}>
                    <Text strong>Общая сумма:</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1} colSpan={2}>
                    <Title level={4} type="success" style={{ margin: 0, textAlign: 'right' }}>
                      {calculateTotal().toLocaleString()} ₽
                    </Title>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>

          <Card title="👥 Назначенные мастера" style={{ marginBottom: 16 }}>
            <List
              dataSource={stageAssignments}
              renderItem={(stage, index) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar style={{ backgroundColor: getPriorityConfig(form.getFieldValue('priority') || 0).color }}>
                        {index + 1}
                      </Avatar>
                    }
                    title={stage.stageTitle}
                    description={
                      <div>
                        <div>Мастер: <Text strong>{stage.employeeName || 'Не назначен'}</Text></div>
                        <div>Срок: {stage.duration} дня</div>
                        {calculatedDeadlines[stage.stageName] && (
                          <div>
                            {calculatedDeadlines[stage.stageName].start} - {calculatedDeadlines[stage.stageName].end}
                          </div>
                        )}
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>

          <Card 
            style={{ 
              backgroundColor: '#e6f7ff',
              border: '1px solid #91d5ff'
            }}
          >
            <Title level={3} style={{ textAlign: 'center', color: '#1890ff' }}>
              🎉 Заказ готов к созданию!
            </Title>
            <Divider />
            <Row justify="space-between">
              <Col>
                <Text strong>Количество работ:</Text>
                <div>{workItems.length}</div>
              </Col>
              <Col>
                <Text strong>Общая сумма:</Text>
                <div style={{ fontSize: '20px', color: '#52c41a' }}>
                  {calculateTotal().toLocaleString()} ₽
                </div>
              </Col>
              <Col>
                <Text strong>Срок сдачи:</Text>
                <div>{form.getFieldValue('deadline')?.format('DD.MM.YYYY')}</div>
              </Col>
            </Row>
          </Card>
        </div>
      ),
    },
  ];

  const next = () => {
    if (currentStep === 0) {
      form.validateFields(['clinicId', 'patientName', 'deadline'])
        .then(() => {
          setCurrentStep(currentStep + 1);
        })
        .catch(() => {
          message.warning('Заполните обязательные поля');
        });
    } else if (currentStep === 1) {
      if (calculateTotal() === 0) {
        message.warning('Добавьте хотя бы одну работу в заказ');
        return;
      }
      const hasWorkType = workItems.every(item => item.workTypeId);
      if (!hasWorkType) {
        message.warning('Выберите вид работ для всех позиций');
        return;
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 2) {
      // Рассчитываем сроки перед переходом к подтверждению
      calculateStageDeadlines();
      setCurrentStep(currentStep + 1);
    }
  };

  const prev = () => {
    setCurrentStep(currentStep - 1);
  };

  return (
    <div style={{ 
      padding: '24px', 
      maxWidth: '1400px', 
      margin: '0 auto',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      minHeight: '100vh'
    }}>
      <Card 
        style={{ 
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: 'none',
          marginBottom: '24px'
        }}
      >
        <div style={{ marginBottom: '24px' }}>
          <Button 
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/dashboard')}
            style={{ marginBottom: '16px' }}
          >
            Назад к дашборду
          </Button>
          <Title level={2} style={{ color: '#1890ff', marginBottom: 8 }}>
            🦷 Создание нового заказа
          </Title>
          <Text type="secondary">
            Заполните информацию о новом заказе согласно ТЗ Kadyev Lab Pro v4.0
          </Text>
        </div>

        <Steps 
          current={currentStep} 
          style={{ marginBottom: '40px' }}
          items={steps.map(item => ({
            title: item.title,
            icon: item.icon
          }))}
        />

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            priority: 0,
            deadline: dayjs().add(7, 'days')
          }}
        >
          <div style={{ 
            minHeight: '400px', 
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '1px solid #f0f0f0'
          }}>
            {steps[currentStep].content}
          </div>

          <div style={{ 
            marginTop: '32px', 
            display: 'flex', 
            justifyContent: 'space-between',
            padding: '16px',
            backgroundColor: '#fafafa',
            borderRadius: '8px'
          }}>
            <div>
              {currentStep > 0 && (
                <Button onClick={prev} size="large">
                  Назад
                </Button>
              )}
            </div>
            <div>
              {currentStep < steps.length - 1 ? (
                <Button type="primary" onClick={next} size="large">
                  Продолжить
                </Button>
              ) : (
                <Space>
                  <Button 
                    onClick={() => setCurrentStep(0)}
                    size="large"
                  >
                    Редактировать
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    loading={loading}
                    icon={<SaveOutlined />}
                    size="large"
                    style={{ 
                      background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                      border: 'none',
                      fontWeight: 'bold'
                    }}
                  >
                    Создать заказ
                  </Button>
                </Space>
              )}
            </div>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default CreateOrder;
