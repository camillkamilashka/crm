import React from 'react';
import { Tag, Tooltip, Progress, Badge } from 'antd';
import { 
  ClockCircleOutlined, 
  WarningOutlined, 
  FireOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined 
} from '@ant-design/icons';
import dayjs from 'dayjs';

interface DeadlineIndicatorProps {
  deadline: string;
  status?: string;
  priority?: number;
}

const DeadlineIndicator: React.FC<DeadlineIndicatorProps> = ({ 
  deadline, 
  status = 'new',
  priority = 0 
}) => {
  const now = dayjs();
  const deadlineDate = dayjs(deadline);
  const diffHours = deadlineDate.diff(now, 'hour');
  const diffDays = Math.floor(diffHours / 24);
  
  // Если заказ уже завершен
  if (status === 'done' || status === 'shipped') {
    return (
      <Tag color="green" icon={<CheckCircleOutlined />}>
        Выполнен
      </Tag>
    );
  }
  
  // Если отменен
  if (status === 'cancelled') {
    return (
      <Tag color="gray" icon={<CloseCircleOutlined />}>
        Отменен
      </Tag>
    );
  }
  
  // Определяем уровень срочности
  let urgencyLevel = 'normal';
  let color = 'blue';
  let icon = <ClockCircleOutlined />;
  let text = '';
  let tooltipText = '';
  
  if (diffHours <= 0) {
    // ПРОСРОЧЕНО
    urgencyLevel = 'overdue';
    color = 'red';
    icon = <FireOutlined />;
    text = `ПРОСРОЧЕНО ${Math.abs(diffDays)} дн.`;
    tooltipText = `Заказ просрочен на ${Math.abs(diffDays)} дней!`;
  } 
  else if (diffHours <= 24) {
    // КРИТИЧЕСКИ (менее суток)
    urgencyLevel = 'critical';
    color = 'red';
    icon = <FireOutlined />;
    text = `${diffHours} ч`;
    tooltipText = `КРИТИЧЕСКИ! Менее суток до сдачи!`;
  } 
  else if (diffHours <= 48) {
    // ОЧЕНЬ СРОЧНО (1-2 дня)
    urgencyLevel = 'very-urgent';
    color = 'orange';
    icon = <WarningOutlined />;
    text = `${diffDays} дн.`;
    tooltipText = `Очень срочно! ${diffDays} дня до сдачи`;
  }
  else if (diffHours <= 96) {
    // СРОЧНО (3-4 дня)
    urgencyLevel = 'urgent';
    color = 'gold';
    icon = <WarningOutlined />;
    text = `${diffDays} дн.`;
    tooltipText = `Срочно! ${diffDays} дня до сдачи`;
  }
  else {
    // НОРМАЛЬНО
    urgencyLevel = 'normal';
    color = priority === 0 ? 'blue' : 'cyan';
    icon = <ClockCircleOutlined />;
    text = `${diffDays} дн.`;
    tooltipText = `Осталось ${diffDays} дней`;
  }
  
  // Добавляем приоритет к тексту
  if (priority === 1) {
    text = `🟨 ${text}`;
  } else if (priority === 2) {
    text = `🟧 ${text}`;
  } else if (priority === 3) {
    text = `🟥 ${text}`;
  }
  
  // Процент выполнения срока
  const totalDuration = 7 * 24; // 7 дней в часах по умолчанию
  const progressPercent = Math.max(0, Math.min(100, ((totalDuration - diffHours) / totalDuration) * 100));
  
  let progressColor = '#52c41a';
  if (urgencyLevel === 'overdue') progressColor = '#ff4d4f';
  else if (urgencyLevel === 'critical') progressColor = '#ff4d4f';
  else if (urgencyLevel === 'very-urgent') progressColor = '#fa8c16';
  else if (urgencyLevel === 'urgent') progressColor = '#faad14';
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <Tooltip title={tooltipText}>
        <Tag 
          color={color} 
          icon={icon}
          style={{ 
            fontWeight: 'bold',
            fontSize: urgencyLevel === 'overdue' ? '14px' : '12px',
            padding: urgencyLevel === 'overdue' ? '4px 8px' : '2px 6px',
            borderRadius: '12px',
            border: urgencyLevel === 'overdue' ? '2px solid #ff4d4f' : '1px solid transparent'
          }}
        >
          {text}
        </Tag>
      </Tooltip>
      
      {urgencyLevel === 'overdue' && (
        <Badge 
          count="!" 
          style={{ 
            backgroundColor: '#ff4d4f',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        />
      )}
      
      {urgencyLevel === 'critical' && (
        <Progress
          percent={100}
          size="small"
          status="exception"
          showInfo={false}
          strokeColor="#ff4d4f"
          style={{ width: '50px' }}
        />
      )}
    </div>
  );
};

export default DeadlineIndicator;
