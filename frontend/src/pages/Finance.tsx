import React, { useState, useEffect } from 'react';
import { 
  Layout, Card, Table, Typography, Tag, Button, Space, 
  Row, Col, Progress, Select, DatePicker, Modal, Form,
  InputNumber, message, Badge, Descriptions, Divider, Input
} from 'antd';
import { 
  DollarOutlined, WalletOutlined, CheckCircleOutlined,
  ClockCircleOutlined, ArrowLeftOutlined, FilterOutlined,
  DownloadOutlined, EyeOutlined, EyeInvisibleOutlined,
  UserOutlined, CalendarOutlined, BankOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

interface SalaryCalculation {
  id: number;
  orderId: number;
  orderNumber: string;
  employeeId: number;
  employeeName: string;
  stageName: string;
  orderTotalPrice: number;
  employeePercentage: number;
  calculatedAmount: number;
  calculationDate: string;
  isPaid: boolean;
  paidDate?: string;
  paymentMethod?: string;
  patientName?: string;
}

interface User {
  id: number;
  login: string;
  fullName: string;
  role: string;
}

// Вспомогательный компонент для статистики
const FinanceStatsCard: React.FC<{
  title: string;
  value: number;
  prefix?: React.ReactNode;
  suffix?: string;
  valueStyle?: React.CSSProperties;
}> = ({ title, value, prefix, suffix, valueStyle }) => {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '28px', fontWeight: 'bold', ...valueStyle }}>
        {prefix} {value.toLocaleString()} {suffix}
      </div>
      <div style={{ color: '#666', marginTop: 4 }}>
        {title}
      </div>
    </div>
  );
};

const Finance: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [salaries, setSalaries] = useState<SalaryCalculation[]>([]);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<any[]>([]);
  const [filterEmployee, setFilterEmployee] = useState<number | undefined>();
  const [dateRange, setDateRange] = useState<any>(null);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState<SalaryCalculation | null>(null);
  const [paymentForm] = Form.useForm();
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
    
    // Загружаем зарплаты
    fetchSalaries();
    fetchEmployees();
  }, [navigate]);

  const fetchSalaries = async (employeeId?: number) => {
    try {
      setLoading(true);
      const url = employeeId 
        ? `/api/finance/salary?employeeId=${employeeId}`
        : '/api/finance/salary';
      
      const response = await axios.get(url);
      setSalaries(response.data);
      
      // Тестовые данные если API не доступен
      if (!response.data || response.data.length === 0) {
        setSalaries(getMockSalaries());
      }
    } catch (error) {
      console.error('Ошибка загрузки зарплат:', error);
      setSalaries(getMockSalaries());
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Ошибка загрузки сотрудников:', error);
    }
  };

  const getMockSalaries = (): SalaryCalculation[] => {
    return [
      {
        id: 1,
        orderId: 1,
        orderNumber: 'ORD-001245',
        employeeId: 1,
        employeeName: 'Ислам',
        stageName: 'CAD/CAM',
        orderTotalPrice: 22000,
        employeePercentage: 15,
        calculatedAmount: 3300,
        calculationDate: '2024-06-15',
        isPaid: false,
        patientName: 'Ращупкина'
      },
      {
        id: 2,
        orderId: 1,
        orderNumber: 'ORD-001245',
        employeeId: 6,
        employeeName: 'Рустам',
        stageName: 'Керамика',
        orderTotalPrice: 22000,
        employeePercentage: 25,
        calculatedAmount: 5500,
        calculationDate: '2024-06-18',
        isPaid: true,
        paidDate: '2024-06-20',
        paymentMethod: 'bank_transfer',
        patientName: 'Ращупкина'
      },
      {
        id: 3,
        orderId: 2,
        orderNumber: 'ORD-001246',
        employeeId: 2,
        employeeName: 'Атабек',
        stageName: 'CAD/CAM',
        orderTotalPrice: 18000,
        employeePercentage: 15,
        calculatedAmount: 2700,
        calculationDate: '2024-06-13',
        isPaid: true,
        paidDate: '2024-06-15',
        paymentMethod: 'cash',
        patientName: 'Щербина'
      },
      {
        id: 4,
        orderId: 2,
        orderNumber: 'ORD-001246',
        employeeId: 5,
        employeeName: 'Ирина',
        stageName: 'Керамика',
        orderTotalPrice: 18000,
        employeePercentage: 20,
        calculatedAmount: 3600,
        calculationDate: '2024-06-16',
        isPaid: false,
        patientName: 'Щербина'
      }
    ];
  };

  const calculateStatistics = () => {
    const total = salaries.reduce((sum, s) => sum + s.calculatedAmount, 0);
    const paid = salaries.filter(s => s.isPaid).reduce((sum, s) => sum + s.calculatedAmount, 0);
    const pending = salaries.filter(s => !s.isPaid).reduce((sum, s) => sum + s.calculatedAmount, 0);
    const pendingCount = salaries.filter(s => !s.isPaid).length;
    
    return { total, paid, pending, pendingCount };
  };

  const getStageDisplayName = (stageName: string) => {
    const stages: Record<string, string> = {
      'plaster': 'Гипсовка',
      'cad': 'CAD/CAM',
      'ceramic': 'Керамика',
      'paint': 'Покраска',
      'control': 'Контроль'
    };
    return stages[stageName] || stageName;
  };

  const handleFilterChange = (employeeId?: number) => {
    setFilterEmployee(employeeId);
    fetchSalaries(employeeId);
  };

  const handleDateChange = (dates: any) => {
    setDateRange(dates);
    // Здесь можно добавить фильтрацию по датам
  };

  const handlePaySalary = (salary: SalaryCalculation) => {
    setSelectedSalary(salary);
    setPaymentModalVisible(true);
  };

  const handlePaymentSubmit = async (values: any) => {
    if (!selectedSalary) return;
    
    try {
      await axios.post('/api/finance/salary/pay', {
        salaryId: selectedSalary.id,
        paymentMethod: values.paymentMethod
      });
      
      message.success('Выплата отмечена успешно!');
      setPaymentModalVisible(false);
      paymentForm.resetFields();
      
      // Обновляем список
      fetchSalaries(filterEmployee);
      
    } catch (error) {
      message.error('Ошибка при отметке выплаты');
    }
  };

  const columns = [
    {
      title: 'Дата расчета',
      dataIndex: 'calculationDate',
      key: 'calculationDate',
      render: (date: string) => dayjs(date).format('DD.MM.YYYY'),
      sorter: (a: SalaryCalculation, b: SalaryCalculation) => 
        dayjs(a.calculationDate).unix() - dayjs(b.calculationDate).unix()
    },
    {
      title: 'Сотрудник',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (name: string, record: SalaryCalculation) => (
        <div>
          <Text strong>{name}</Text>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {getStageDisplayName(record.stageName)}
          </div>
        </div>
      )
    },
    {
      title: 'Заказ',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (orderNumber: string, record: SalaryCalculation) => (
        <div>
          <Text strong>{orderNumber}</Text>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.patientName}
          </div>
        </div>
      )
    },
    {
      title: 'Стоимость заказа',
      dataIndex: 'orderTotalPrice',
      key: 'orderTotalPrice',
      render: (price: number) => (
        <Text>{price.toLocaleString()} ₽</Text>
      )
    },
    {
      title: 'Процент',
      dataIndex: 'employeePercentage',
      key: 'employeePercentage',
      render: (percentage: number) => (
        <Tag color="blue">{percentage}%</Tag>
      )
    },
    {
      title: 'Сумма',
      dataIndex: 'calculatedAmount',
      key: 'calculatedAmount',
      render: (amount: number, record: SalaryCalculation) => (
        <Text strong type={record.isPaid ? 'success' : 'warning'}>
          {amount.toLocaleString()} ₽
        </Text>
      )
    },
    {
      title: 'Статус',
      dataIndex: 'isPaid',
      key: 'isPaid',
      render: (isPaid: boolean, record: SalaryCalculation) => {
        if (isPaid) {
          return (
            <Tag color="green" icon={<CheckCircleOutlined />}>
              Выплачено {record.paidDate && dayjs(record.paidDate).format('DD.MM')}
            </Tag>
          );
        }
        return (
          <Tag color="orange" icon={<ClockCircleOutlined />}>
            К выплате
          </Tag>
        );
      }
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: SalaryCalculation) => {
        if (record.isPaid || user?.role !== 'admin') {
          return <EyeOutlined style={{ color: '#666' }} />;
        }
        return (
          <Button
            type="link"
            onClick={() => handlePaySalary(record)}
            icon={<DollarOutlined />}
          >
            Выплатить
          </Button>
        );
      }
    }
  ];

  const stats = calculateStatistics();

  if (!user) {
    return <div>Загрузка...</div>;
  }

  const isDirectorOrAdmin = user.role === 'director' || user.role === 'admin';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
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
              💰 Финансовый модуль
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
              Расчет и выплата зарплат {isDirectorOrAdmin ? '(полный доступ)' : '(ограниченный доступ)'}
            </Text>
          </div>
        </div>
        
        <Space>
          {isDirectorOrAdmin && (
            <Button 
              icon={<DownloadOutlined />}
              style={{ 
                background: 'rgba(255,255,255,0.2)',
                borderColor: 'rgba(255,255,255,0.3)',
                color: '#fff'
              }}
            >
              Экспорт
            </Button>
          )}
        </Space>
      </Header>
      
      <Content style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Статистика */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <FinanceStatsCard
                title="Общая сумма"
                value={stats.total}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#1890ff' }}
                suffix="₽"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <FinanceStatsCard
                title="Выплачено"
                value={stats.paid}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
                suffix="₽"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <FinanceStatsCard
                title="К выплате"
                value={stats.pending}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#fa8c16' }}
                suffix="₽"
              />
              <Badge count={stats.pendingCount} style={{ marginTop: 8 }} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <FinanceStatsCard
                title="Сотрудников"
                value={employees.length}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Фильтры */}
        <Card style={{ marginBottom: 24 }}>
          <Space size="large">
            <div>
              <Text strong style={{ marginRight: 8 }}>Сотрудник:</Text>
              <Select
                placeholder="Все сотрудники"
                style={{ width: 200 }}
                onChange={handleFilterChange}
                allowClear
              >
                {employees.map(emp => (
                  <Option key={emp.id} value={emp.id}>
                    {emp.fullName} ({emp.role})
                  </Option>
                ))}
              </Select>
            </div>
            
            <div>
              <Text strong style={{ marginRight: 8 }}>Период:</Text>
              <RangePicker
                onChange={handleDateChange}
                format="DD.MM.YYYY"
              />
            </div>
            
            <Button icon={<FilterOutlined />}>
              Применить фильтры
            </Button>
          </Space>
        </Card>

        {/* Таблица зарплат */}
        <Card
          title={
            <div>
              <WalletOutlined /> Расчеты зарплат
              <Text type="secondary" style={{ marginLeft: 8, fontSize: '14px' }}>
                {salaries.length} записей
              </Text>
            </div>
          }
          extra={
            <Space>
              {!isDirectorOrAdmin && (
                <Tag color="blue" icon={<EyeInvisibleOutlined />}>
                  Только ваши данные
                </Tag>
              )}
              <Text type="secondary">
                {dayjs().format('DD.MM.YYYY HH:mm')}
              </Text>
            </Space>
          }
        >
          <Table
            columns={columns}
            dataSource={salaries}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Всего ${total} записей`
            }}
            summary={() => {
              const totalAmount = salaries.reduce((sum, s) => sum + s.calculatedAmount, 0);
              const totalPaid = salaries.filter(s => s.isPaid).reduce((sum, s) => sum + s.calculatedAmount, 0);
              
              return (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={5}>
                    <Text strong>Итого:</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1}>
                    <Text strong>{totalAmount.toLocaleString()} ₽</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2} colSpan={2}>
                    <Space>
                      <Text type="success">
                        Выплачено: {totalPaid.toLocaleString()} ₽
                      </Text>
                      <Text type="warning">
                        Осталось: {(totalAmount - totalPaid).toLocaleString()} ₽
                      </Text>
                    </Space>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              );
            }}
          />
        </Card>

        {/* Информация для сотрудников */}
        {!isDirectorOrAdmin && (
          <Card style={{ marginTop: 24, backgroundColor: '#f6ffed' }}>
            <Title level={5}>📋 Информация о ваших выплатах:</Title>
            <ul>
              <li>Вы видите только свои расчеты зарплат</li>
              <li>Статус "К выплате" означает, что сумма ожидает выплаты</li>
              <li>После выплаты статус изменится на "Выплачено"</li>
              <li>Все расчеты производятся автоматически при завершении этапа</li>
              <li>Вопросы по выплатам — директору или администратору</li>
            </ul>
          </Card>
        )}
      </Content>

      {/* Модальное окно выплаты */}
      <Modal
        title="💳 Отметка выплаты зарплаты"
        open={paymentModalVisible}
        onCancel={() => setPaymentModalVisible(false)}
        footer={null}
      >
        {selectedSalary && (
          <div>
            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Сотрудник">
                <Text strong>{selectedSalary.employeeName}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Заказ">
                {selectedSalary.orderNumber} • {selectedSalary.patientName}
              </Descriptions.Item>
              <Descriptions.Item label="Этап">
                {getStageDisplayName(selectedSalary.stageName)}
              </Descriptions.Item>
              <Descriptions.Item label="Сумма к выплате">
                <Title level={4} type="warning">
                  {selectedSalary.calculatedAmount.toLocaleString()} ₽
                </Title>
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            <Form
              form={paymentForm}
              layout="vertical"
              onFinish={handlePaymentSubmit}
            >
              <Form.Item
                name="paymentMethod"
                label="Способ выплаты"
                rules={[{ required: true, message: 'Выберите способ выплаты' }]}
              >
                <Select placeholder="Выберите способ выплаты">
                  <Option value="cash">
                    <BankOutlined /> Наличные
                  </Option>
                  <Option value="bank_transfer">
                    <BankOutlined /> Банковский перевод
                  </Option>
                  <Option value="card">
                    <BankOutlined /> На карту
                  </Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="paymentDate"
                label="Дата выплаты"
                initialValue={dayjs()}
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  format="DD.MM.YYYY"
                />
              </Form.Item>

              <Form.Item
                name="notes"
                label="Примечание"
              >
                <Input.TextArea 
                  rows={3}
                  placeholder="Дополнительная информация о выплате..."
                />
              </Form.Item>

              <div style={{ textAlign: 'right' }}>
                <Space>
                  <Button onClick={() => setPaymentModalVisible(false)}>
                    Отмена
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    icon={<CheckCircleOutlined />}
                  >
                    Подтвердить выплату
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

export default Finance;
