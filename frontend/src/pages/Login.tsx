import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Row, Col, Layout } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Title, Text } = Typography;
const { Content } = Layout;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: { login: string; password: string }) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/login', values);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        message.success('Вход выполнен успешно!');
        navigate('/dashboard');
      }
    } catch (error: any) {
      if (error.response?.status === 400) {
        message.error('Неверный логин или пароль');
      } else {
        message.error('Ошибка соединения с сервером');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Content style={{ padding: '20px' }}>
        <Row justify="center" align="middle" style={{ minHeight: '90vh' }}>
          <Col xs={24} sm={20} md={16} lg={8}>
            <Card 
              style={{ 
                borderRadius: '12px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                border: 'none'
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <Title level={2} style={{ color: '#1890ff', marginBottom: 8 }}>
                  🦷 Kadyev Lab Pro
                </Title>
                <Text type="secondary">CRM система стоматологической лаборатории</Text>
              </div>
              
              <Form
                name="login"
                onFinish={onFinish}
                autoComplete="off"
                layout="vertical"
                initialValues={{ login: 'admin', password: 'admin' }}
              >
                <Form.Item
                  label="Логин"
                  name="login"
                  rules={[{ required: true, message: 'Введите логин!' }]}
                >
                  <Input
                    prefix={<UserOutlined />}
                    placeholder="Введите логин"
                    size="large"
                    disabled={loading}
                  />
                </Form.Item>

                <Form.Item
                  label="Пароль"
                  name="password"
                  rules={[{ required: true, message: 'Введите пароль!' }]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Введите пароль"
                    size="large"
                    disabled={loading}
                  />
                </Form.Item>

                <Form.Item style={{ marginBottom: 8 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    size="large"
                    block
                    style={{ height: '48px', fontSize: '16px' }}
                  >
                    {loading ? 'Вход...' : 'Войти в систему'}
                  </Button>
                </Form.Item>
              </Form>
              
              <div style={{ 
                textAlign: 'center', 
                marginTop: 24,
                padding: '16px',
                backgroundColor: '#f6ffed',
                borderRadius: '8px',
                border: '1px solid #b7eb8f'
              }}>
                <Text type="secondary">
                  <strong>📋 Демо доступ:</strong><br />
                  Логин: <Text strong>admin</Text><br />
                  Пароль: <Text strong>admin</Text>
                </Text>
              </div>
            </Card>
            
            <div style={{ 
              textAlign: 'center', 
              marginTop: 24, 
              padding: '16px',
              color: 'rgba(255,255,255,0.9)',
              backgroundColor: 'rgba(0,0,0,0.1)',
              borderRadius: '8px'
            }}>
              <Text>
                © {new Date().getFullYear()} Kadyev Lab Pro CRM v1.0<br />
                <small>Система управления стоматологической лабораторией</small>
              </Text>
            </div>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default Login;
