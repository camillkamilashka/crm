import React, { useEffect, useState } from 'react';
import { 
  Layout, Card, Row, Col, Statistic, Table, Button, 
  Typography, Avatar, Tag, message, Space, Badge
} from 'antd';
import { 
  UserOutlined, 
  ShoppingCartOutlined, 
  ClockCircleOutlined,
  DollarOutlined,
  LogoutOutlined,
  PlusOutlined,
  TeamOutlined,
  FireOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';

dayjs.locale('ru');

const { Header, Content } = Layout;
const { Title, Text } = Typography;

interface Order {
  id: number;
  orderNumber: string;
  patientName: string;
  patientPhone: string;
  clinic: { name: string } | null;
  totalPrice: number;
  status: string;
  deadline: string;
  createdAt: string;
  priority: number;
}

interface User {
  id: number;
  login: string;
  fullName: string;
  role: string;
}

const Dashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    fetchOrders();
  }, [navigate]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setOrders(response.data);
    } catch (error: any) {
      if (error.response?.status === 401) {
        message.error('Сессия истекла');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else {
        message.error('Ошибка при загрузке заказов');
        // Тестовые данные если API не доступно
        setOrders([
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
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    message.success('Вы вышли из системы');
    navigate('/login');
  };

  const handleCreateOrder = () => {
    navigate('/orders/create'); // ТЕПЕРЬ РАБОТАЕТ!
  };

  // Расчет статистики
  const stats = {
    totalOrders: orders.length,
    ordersInProgress: orders.filter(order => order.status === 'in_progress').length,
    overdueOrders: orders.filter(order => 
      dayjs(order.deadline).isBefore(dayjs()) && order.status !== 'done'
    ).length,
    totalRevenue: orders.reduce((sum, order) => sum + order.totalPrice, 0)
  };

  const columns = [
    {
      title: 'Номер заказа',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (text: string) => <Text strong style={{ color: '#1890ff' }}>{text}</Text>,
    },
    {
      title: 'Пациент',
      dataIndex: 'patientName',
      key: 'patientName',
    },
    {
      title: 'Клиника',
      key: 'clinic',
      render: (_: any, record: Order) => record.clinic?.name || '—',
    },
    {
      title: 'Сумма',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (price: number) => (
        <Text strong style={{ color: '#52c41a' }}>
          {price.toLocaleString('ru-RU')} ₽
        </Text>
      ),
    },
    {
      title: 'Срок',
      dataIndex: 'deadline',
      key: 'deadline',
      render: (date: string) => {
        const isOverdue = dayjs(date).isBefore(dayjs());
        return (
          <Badge 
            status={isOverdue ? 'error' : 'processing'} 
            text={
              <Text type={isOverdue ? 'danger' : 'secondary'}>
                {dayjs(date).format('DD.MM.YYYY')}
                {isOverdue && ' ⚠️'}
              </Text>
            }
          />
        );
      }
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: Order) => {
        const statusConfig: any = {
          'new': { color: 'blue', text: 'Новый', icon: <PlusOutlined /> },
          'in_progress': { color: 'orange', text: 'В работе', icon: <ClockCircleOutlined /> },
          'done': { color: 'green', text: 'Выполнен', icon: <CheckCircleOutlined /> },
        };
        const config = statusConfig[status] || { color: 'default', text: status, icon: null };
        
        const priorityConfig: any = {
          0: null,
          1: { color: 'gold', text: 'Срочный' },
          2: { color: 'volcano', text: 'Очень срочный' },
          3: { color: 'red', text: 'Критичный', icon: <FireOutlined /> }
        };
        const priority = priorityConfig[record.priority];
        
        return (
          <Space>
            <Tag 
              color={config.color} 
              icon={config.icon}
              style={{ borderRadius: '12px', padding: '4px 8px' }}
            >
              {config.text}
            </Tag>
            {priority && (
              <Tag 
                color={priority.color} 
                icon={priority.icon}
                style={{ borderRadius: '12px', padding: '4px 8px' }}
              >
                {priority.text}
              </Tag>
            )}
          </Space>
        );
      }
    },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return 'Доброй ночи';
    if (hour < 12) return 'Доброе утро';
    if (hour < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Avatar 
              style={{ 
                backgroundColor: '#fff',
                color: '#764ba2',
                fontSize: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
              }}
              icon={<TeamOutlined />}
              size="large"
            />
            <div>
              <Title level={3} style={{ margin: 0, color: '#fff' }}>
                🦷 Kadyev Lab Pro
              </Title>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>
                CRM система стоматологической лаборатории
              </Text>
            </div>
          </div>
          
          <div style={{ marginLeft: '32px', color: '#fff' }}>
            <Text strong style={{ color: '#fff' }}>
              {getGreeting()}, {user?.fullName}!
            </Text>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
              Роль: <Tag color="blue" style={{ marginLeft: '4px' }}>
                {user?.role === 'admin' ? 'Администратор' : 'Пользователь'}
              </Tag>
            </div>
          </div>
        </div>
        
        <Space>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={handleCreateOrder}
            size="large"
            style={{ 
              background: '#52c41a',
              borderColor: '#52c41a',
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(82,196,26,0.4)'
            }}
          >
            Новый заказ
          </Button>
          <Button 
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            size="large"
            style={{ 
              background: 'rgba(255,255,255,0.2)',
              borderColor: 'rgba(255,255,255,0.3)',
              color: '#fff'
            }}
          >
            Выйти
          </Button>
        </Space>
      </Header>
      
      <Content style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} lg={6}>
            <Card 
              hoverable
              style={{ 
                borderRadius: '12px', 
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                background: 'linear-gradient(135deg, #f6f8ff 0%, #eef1ff 100%)'
              }}
            >
              <Statistic
                title="Всего заказов"
                value={stats.totalOrders}
                prefix={<ShoppingCartOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff', fontSize: '32px', fontWeight: 'bold' }}
              />
              <Text type="secondary" style={{ marginTop: '8px', display: 'block' }}>
                <ClockCircleOutlined /> За все время
              </Text>
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card 
              hoverable
              style={{ 
                borderRadius: '12px', 
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                background: 'linear-gradient(135deg, #fff8f6 0%, #fff1ee 100%)'
              }}
            >
              <Statistic
                title="В работе"
                value={stats.ordersInProgress}
                prefix={<ClockCircleOutlined style={{ color: '#fa8c16' }} />}
                valueStyle={{ color: '#fa8c16', fontSize: '32px', fontWeight: 'bold' }}
              />
              <Text type="secondary" style={{ marginTop: '8px', display: 'block' }}>
                ⚙️ Активные заказы
              </Text>
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card 
              hoverable
              style={{ 
                borderRadius: '12px', 
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                background: 'linear-gradient(135deg, #fff6f6 0%, #ffeeee 100%)'
              }}
            >
              <Statistic
                title="Просрочено"
                value={stats.overdueOrders}
                prefix={<ClockCircleOutlined style={{ color: '#ff4d4f' }} />}
                valueStyle={{ color: '#ff4d4f', fontSize: '32px', fontWeight: 'bold' }}
              />
              <Text type="secondary" style={{ marginTop: '8px', display: 'block' }}>
                ⚠️ Требуют внимания
              </Text>
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card 
              hoverable
              style={{ 
                borderRadius: '12px', 
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                background: 'linear-gradient(135deg, #f6fff6 0%, #eeffee 100%)'
              }}
            >
              <Statistic
                title="Выручка"
                value={stats.totalRevenue}
                prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a', fontSize: '32px', fontWeight: 'bold' }}
                suffix="₽"
              />
              <Text type="secondary" style={{ marginTop: '8px', display: 'block' }}>
                💰 Общая сумма
              </Text>
            </Card>
          </Col>
        </Row>
        
        <Card 
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingCartOutlined style={{ color: '#1890ff' }} />
              <span>Последние заказы</span>
              <Tag color="blue" style={{ marginLeft: '8px', fontWeight: 'bold' }}>
                {orders.length} всего
              </Tag>
            </div>
          }
          extra={
            <Space>
              <Button 
                type="link" 
                onClick={fetchOrders}
                loading={loading}
                icon={<CheckCircleOutlined />}
              >
                Обновить
              </Button>
              <Button 
                type="primary" 
                onClick={handleCreateOrder}
                icon={<PlusOutlined />}
              >
                Создать заказ
              </Button>
            </Space>
          }
          style={{ 
            borderRadius: '12px',
            border: 'none',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}
        >
          <Table 
            columns={columns} 
            dataSource={orders.slice(0, 10)} 
            loading={loading}
            rowKey="id"
            pagination={{ 
              pageSize: 10,
              showSizeChanger: false,
              showTotal: (total) => `Всего ${total} заказов`
            }}
            locale={{ emptyText: 'Заказы не найдены' }}
            onRow={(record) => ({
              onClick: () => {
                message.info(`Заказ ${record.orderNumber} - в разработке`);
              },
              style: { cursor: 'pointer' }
            })}
          />
        </Card>
        
        <div style={{ 
          marginTop: '32px', 
          textAlign: 'center', 
          color: '#666',
          padding: '24px',
          backgroundColor: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          <Text type="secondary">
            🦷 Kadyev Lab Pro CRM v1.0 | {new Date().getFullYear()} г. | 
            <Text code style={{ marginLeft: '8px', fontWeight: 'bold' }}>
              {dayjs().format('DD.MM.YYYY HH:mm:ss')}
            </Text>
          </Text>
          <div style={{ marginTop: '8px', fontSize: '12px' }}>
            <Text type="secondary">Система управления стоматологической лабораторией</Text>
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default Dashboard;
