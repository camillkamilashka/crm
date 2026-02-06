import React, { useState, useEffect } from 'react';
import { 
  Layout, Card, Row, Col, List, Button, Typography, Tag, 
  Space, Avatar, Progress, Modal, Form, Input, Upload, 
  message, Badge, Tabs, Timeline, Descriptions, Divider
} from 'antd';
import { 
  PlayCircleOutlined, CheckCircleOutlined, WarningOutlined,
  ClockCircleOutlined, UserOutlined, FileImageOutlined,
  UploadOutlined, CalendarOutlined, PhoneOutlined,
  CameraOutlined, FileDoneOutlined, TeamOutlined,
  ArrowLeftOutlined, HistoryOutlined, SettingOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;

interface ProductionTask {
  id: number;
  orderId: number;
  orderNumber: string;
  patientName: string;
  clinic: string;
  stageName: string;
  stageId: number;
  deadline: string;
  priority: number;
  specialInstructions?: string;
  status: 'waiting' | 'in_progress' | 'done';
  timeRemaining?: string;
}

interface User {
  id: number;
  login: string;
  fullName: string;
  role: string;
  roleName: string;
}

interface StageCompletionData {
  resultPhotoUrl?: string;
  internalComment: string;
  files?: any[];
}

// Вспомогательный компонент для статистики
const StatsCard: React.FC<{
  title: string;
  value: number;
  valueStyle?: React.CSSProperties;
}> = ({ title, value, valueStyle }) => {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '32px', fontWeight: 'bold', ...valueStyle }}>
        {value}
      </div>
      <div style={{ color: '#666', marginTop: 4 }}>
        {title}
      </div>
    </div>
  );
};

const ProductionBoard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<ProductionTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<ProductionTask | null>(null);
  const [completionModalVisible, setCompletionModalVisible] = useState(false);
  const [completionForm] = Form.useForm();
  const [fileList, setFileList] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('tasks');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    
    const userObj = JSON.parse(userData);
    setUser(userObj);
    
    // Загружаем задачи для текущего пользователя
    fetchUserTasks(userObj.id);
  }, [navigate]);

  const fetchUserTasks = async (employeeId: number) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/production/my-tasks?employeeId=${employeeId}`);
      
      const formattedTasks: ProductionTask[] = response.data.tasks.map((task: any) => ({
        ...task,
        status: 'in_progress',
        timeRemaining: calculateTimeRemaining(task.deadline)
      }));
      
      setTasks(formattedTasks);
      
      // Тестовые задачи если API не вернул
      if (formattedTasks.length === 0 && user) {
        setTasks(getMockTasks(user));
      }
      
    } catch (error) {
      console.error('Ошибка загрузки задач:', error);
      // Тестовые данные
      if (user) {
        setTasks(getMockTasks(user));
      }
    } finally {
      setLoading(false);
    }
  };

  const getMockTasks = (currentUser: User): ProductionTask[] => {
    const roleTasks: Record<string, ProductionTask[]> = {
      'cad': [
        {
          id: 1,
          orderId: 1,
          orderNumber: 'ORD-001245',
          patientName: 'Ращупкина',
          clinic: 'Клиника Витован',
          stageName: 'CAD/CAM',
          stageId: 2,
          deadline: new Date(Date.now() + 86400000).toISOString(),
          priority: 3,
          specialInstructions: 'цвет на глаз Рустама, срочно!',
          status: 'in_progress',
          timeRemaining: '1 день'
        },
        {
          id: 2,
          orderId: 2,
          orderNumber: 'ORD-001246',
          patientName: 'Щербина',
          clinic: 'Стоматология Дента',
          stageName: 'CAD/CAM',
          stageId: 7,
          deadline: new Date(Date.now() + 172800000).toISOString(),
          priority: 0,
          status: 'in_progress',
          timeRemaining: '2 дня'
        }
      ],
      'ceramist': [
        {
          id: 3,
          orderId: 2,
          orderNumber: 'ORD-001246',
          patientName: 'Щербина',
          clinic: 'Стоматология Дента',
          stageName: 'Керамика',
          stageId: 8,
          deadline: new Date(Date.now() + 259200000).toISOString(),
          priority: 0,
          status: 'in_progress',
          timeRemaining: '3 дня'
        }
      ],
      'plasterer': [
        {
          id: 4,
          orderId: 3,
          orderNumber: 'ORD-001247',
          patientName: 'Иванов',
          clinic: 'Дент Арт',
          stageName: 'Гипсовка',
          stageId: 9,
          deadline: new Date(Date.now() + 86400000).toISOString(),
          priority: 1,
          status: 'in_progress',
          timeRemaining: '1 день'
        }
      ],
      'painter': [],
      'admin': [],
      'director': []
    };
    
    return roleTasks[currentUser.role] || [];
  };

  const calculateTimeRemaining = (deadline: string): string => {
    const deadlineDate = dayjs(deadline);
    const now = dayjs();
    const diffHours = deadlineDate.diff(now, 'hour');
    
    if (diffHours <= 0) return 'ПРОСРОЧЕНО';
    if (diffHours < 24) return `${diffHours} ч`;
    if (diffHours < 168) return `${Math.floor(diffHours / 24)} д`;
    return `${Math.floor(diffHours / 168)} нед`;
  };

  const getStageInfo = (stageName: string) => {
    const stages: Record<string, { title: string; color: string; icon: React.ReactNode }> = {
      'plaster': { 
        title: 'Гипсовка', 
        color: 'blue', 
        icon: <TeamOutlined /> 
      },
      'cad': { 
        title: 'CAD/CAM', 
        color: 'geekblue', 
        icon: <SettingOutlined /> 
      },
      'ceramic': { 
        title: 'Керамика', 
        color: 'purple', 
        icon: <CameraOutlined /> 
      },
      'paint': { 
        title: 'Покраска', 
        color: 'gold', 
        icon: <FileImageOutlined /> 
      },
      'control': { 
        title: 'Контроль', 
        color: 'green', 
        icon: <CheckCircleOutlined /> 
      }
    };
    
    return stages[stageName] || { title: stageName, color: 'default', icon: null };
  };

  const getPriorityTag = (priority: number) => {
    const config = [
      { color: 'blue', text: 'Обычный' },
      { color: 'gold', text: 'Срочный' },
      { color: 'orange', text: 'Очень срочный' },
      { color: 'red', text: 'Критичный' }
    ][priority];
    
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const handleStartTask = async (task: ProductionTask) => {
    try {
      const response = await axios.post('/api/production/start-stage', {
        orderId: task.orderId,
        stageName: task.stageName,
        employeeId: user?.id
      });
      
      message.success('Задача взята в работу!');
      setActiveTask(task);
    } catch (error) {
      message.error('Ошибка при запуске задачи');
    }
  };

  const handleCompleteTask = (task: ProductionTask) => {
    setActiveTask(task);
    setCompletionModalVisible(true);
  };

  const handleFinishStage = async (values: StageCompletionData) => {
    if (!activeTask || !user) return;
    
    try {
      const completionData = {
        orderId: activeTask.orderId,
        stageName: activeTask.stageName,
        resultPhotoUrl: values.resultPhotoUrl,
        internalComment: values.internalComment,
        files: fileList
      };
      
      await axios.post('/api/production/finish-stage', completionData);
      
      message.success('Этап успешно завершен!');
      setCompletionModalVisible(false);
      completionForm.resetFields();
      setFileList([]);
      
      // Обновляем список задач
      fetchUserTasks(user.id);
      
    } catch (error) {
      message.error('Ошибка при завершении этапа');
    }
  };

  const renderTaskCard = (task: ProductionTask) => {
    const stageInfo = getStageInfo(task.stageName);
    const isUrgent = task.priority >= 2 || task.timeRemaining === 'ПРОСРОЧЕНО';
    
    return (
      <Card
        key={task.id}
        style={{ 
          marginBottom: 16,
          borderLeft: isUrgent ? '4px solid #ff4d4f' : '4px solid #1890ff',
          borderRadius: '8px'
        }}
        hoverable
      >
        <Row gutter={16} align="middle">
          <Col span={4}>
            <Avatar 
              size={48}
              icon={stageInfo.icon}
              style={{ backgroundColor: isUrgent ? '#ff4d4f' : '#1890ff' }}
            />
          </Col>
          
          <Col span={14}>
            <div style={{ marginBottom: 8 }}>
              <Title level={5} style={{ margin: 0 }}>
                {task.orderNumber} • {task.patientName}
              </Title>
              <Text type="secondary">{task.clinic}</Text>
            </div>
            
            <Space size={[8, 8]} wrap>
              <Tag color={stageInfo.color} icon={stageInfo.icon}>
                {stageInfo.title}
              </Tag>
              {getPriorityTag(task.priority)}
              <Tag color={isUrgent ? 'red' : 'blue'} icon={<ClockCircleOutlined />}>
                {task.timeRemaining}
              </Tag>
            </Space>
            
            {task.specialInstructions && (
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">
                  <WarningOutlined /> {task.specialInstructions}
                </Text>
              </div>
            )}
          </Col>
          
          <Col span={6} style={{ textAlign: 'right' }}>
            <Space direction="vertical">
              <Button 
                type="primary" 
                icon={<PlayCircleOutlined />}
                onClick={() => handleStartTask(task)}
                block
                size="large"
              >
                ВЗЯТЬ В РАБОТУ
              </Button>
              
              <Button 
                type="default"
                icon={<CheckCircleOutlined />}
                onClick={() => handleCompleteTask(task)}
                block
                size="large"
              >
                ЗАВЕРШИТЬ
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>
    );
  };

  const renderCompletedTasks = () => {
    // Для демо - показываем завершенные задачи
    const completedTasks = [
      {
        id: 5,
        orderNumber: 'ORD-001244',
        patientName: 'Петров',
        stageName: 'CAD/CAM',
        completedDate: new Date(Date.now() - 86400000).toISOString(),
        result: '✅ Успешно'
      },
      {
        id: 6,
        orderNumber: 'ORD-001243',
        patientName: 'Сидорова',
        stageName: 'Керамика',
        completedDate: new Date(Date.now() - 172800000).toISOString(),
        result: '✅ Успешно'
      }
    ];
    
    return (
      <Timeline>
        {completedTasks.map(task => (
          <Timeline.Item 
            key={task.id}
            color="green"
            dot={<CheckCircleOutlined />}
          >
            <Card size="small">
              <div>
                <Text strong>{task.orderNumber} • {task.patientName}</Text>
                <div>
                  <Tag color="green">{getStageInfo(task.stageName).title}</Tag>
                  <Text type="secondary">
                    Завершено: {dayjs(task.completedDate).format('DD.MM.YYYY HH:mm')}
                  </Text>
                </div>
                <Text type="success">{task.result}</Text>
              </div>
            </Card>
          </Timeline.Item>
        ))}
      </Timeline>
    );
  };

  const renderStatistics = () => {
    const stats = {
      totalTasks: tasks.length,
      completedToday: 2,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      efficiency: 85 // процент
    };
    
    return (
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card size="small">
            <StatsCard
              title="Всего задач"
              value={stats.totalTasks}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <StatsCard
              title="Выполнено сегодня"
              value={stats.completedToday}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <StatsCard
              title="В работе"
              value={stats.inProgress}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Progress
              type="circle"
              percent={stats.efficiency}
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <Text type="secondary">Эффективность</Text>
            </div>
          </Card>
        </Col>
      </Row>
    );
  };

  if (!user) {
    return <div>Загрузка...</div>;
  }

  const roleDisplayName = user.roleName || 
    (user.role === 'cad' ? 'CAD-специалист' :
     user.role === 'ceramist' ? 'Керамист' :
     user.role === 'plasterer' ? 'Гипсовщик' :
     user.role === 'painter' ? 'Мастер покраски' : user.role);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: 'linear-gradient(135deg, #36D1DC 0%, #5B86E5 100%)',
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button 
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/dashboard')}
            style={{ 
              background: 'rgba(255,255,255,0.2)',
              borderColor: 'rgba(255,255,255,0.3)',
              color: '#fff'
            }}
          >
            Назад
          </Button>
          
          <div>
            <Title level={4} style={{ margin: 0, color: '#fff' }}>
              🏭 Рабочий стол специалиста
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
              {roleDisplayName} • {user.fullName}
            </Text>
          </div>
        </div>
        
        <Avatar 
          size="large"
          icon={<UserOutlined />}
          style={{ backgroundColor: '#fff', color: '#5B86E5' }}
        >
          {user.fullName.charAt(0)}
        </Avatar>
      </Header>
      
      <Content style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <Card style={{ marginBottom: 24, borderRadius: '12px' }}>
          {renderStatistics()}
        </Card>
        
        <Tabs 
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'tasks',
              label: (
                <span>
                  <PlayCircleOutlined /> Активные задачи
                  <Badge count={tasks.length} style={{ marginLeft: 8 }} />
                </span>
              ),
              children: (
                <div>
                  {tasks.length > 0 ? (
                    tasks.map(renderTaskCard)
                  ) : (
                    <Card>
                      <div style={{ textAlign: 'center', padding: '40px' }}>
                        <CheckCircleOutlined style={{ fontSize: '48px', color: '#52c41a' }} />
                        <Title level={4} style={{ marginTop: 16 }}>
                          Нет активных задач
                        </Title>
                        <Text type="secondary">
                          Все задачи выполнены. Ожидайте новых назначений.
                        </Text>
                      </div>
                    </Card>
                  )}
                </div>
              )
            },
            {
              key: 'completed',
              label: <span><HistoryOutlined /> История работ</span>,
              children: renderCompletedTasks()
            },
            {
              key: 'info',
              label: <span><UserOutlined /> Информация</span>,
              children: (
                <Card>
                  <Descriptions title="Информация о специалисте" column={1}>
                    <Descriptions.Item label="ФИО">
                      <Text strong>{user.fullName}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Должность">
                      <Tag color="blue">{roleDisplayName}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Логин">
                      {user.login}
                    </Descriptions.Item>
                    <Descriptions.Item label="Процент от работ">
                      {user.role === 'cad' && '15% от CAD/CAM, 10% от покраски'}
                      {user.role === 'ceramist' && '20-25% от керамики'}
                      {user.role === 'painter' && '10% от покраски'}
                      {user.role === 'plasterer' && 'Фиксированная ставка'}
                    </Descriptions.Item>
                  </Descriptions>
                  
                  <Divider />
                  
                  <Title level={5}>📋 Инструкция по работе:</Title>
                  <List
                    size="small"
                    dataSource={[
                      '1. Выберите задачу из списка "Активные задачи"',
                      '2. Нажмите "ВЗЯТЬ В РАБОТУ" для начала выполнения',
                      '3. После завершения работы нажмите "ЗАВЕРШИТЬ"',
                      '4. Загрузите фото результата и добавьте комментарий',
                      '5. Система автоматически рассчитает вашу зарплату'
                    ]}
                    renderItem={item => <List.Item>{item}</List.Item>}
                  />
                </Card>
              )
            }
          ]}
        />
      </Content>

      {/* Модальное окно завершения этапа */}
      <Modal
        title={
          <div>
            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
            Завершение этапа: {activeTask?.stageName.toUpperCase()}
          </div>
        }
        open={completionModalVisible}
        onCancel={() => setCompletionModalVisible(false)}
        footer={null}
        width={600}
      >
        {activeTask && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Заказ">
                  <Text strong>{activeTask.orderNumber}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Пациент">
                  {activeTask.patientName}
                </Descriptions.Item>
                <Descriptions.Item label="Клиника">
                  {activeTask.clinic}
                </Descriptions.Item>
              </Descriptions>
            </Card>
            
            <Form
              form={completionForm}
              layout="vertical"
              onFinish={handleFinishStage}
            >
              <Form.Item
                name="resultPhotoUrl"
                label="Фото результата (URL)"
                rules={[{ required: true, message: 'Укажите ссылку на фото' }]}
              >
                <Input 
                  placeholder="https://example.com/photo.jpg"
                  prefix={<CameraOutlined />}
                />
              </Form.Item>
              
              <Form.Item
                name="internalComment"
                label="Комментарий о выполненной работе"
                rules={[{ required: true, message: 'Добавьте комментарий' }]}
              >
                <TextArea 
                  rows={4}
                  placeholder="Опишите выполненную работу, особенности, проблемы..."
                />
              </Form.Item>
              
              <Form.Item
                name="files"
                label="Файлы (STL, сканы)"
              >
                <Upload
                  fileList={fileList}
                  onChange={({ fileList }) => setFileList(fileList)}
                  beforeUpload={() => false}
                  multiple
                >
                  <Button icon={<UploadOutlined />}>Загрузить файлы</Button>
                </Upload>
              </Form.Item>
              
              <div style={{ textAlign: 'right', marginTop: 24 }}>
                <Space>
                  <Button onClick={() => setCompletionModalVisible(false)}>
                    Отмена
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    icon={<CheckCircleOutlined />}
                  >
                    Завершить этап
                  </Button>
                </Space>
              </div>
            </Form>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default ProductionBoard;
