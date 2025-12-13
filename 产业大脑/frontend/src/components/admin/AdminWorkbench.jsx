import React, { useState } from 'react'
import { Card, Tabs, Button, Space, Badge, Row, Col, Statistic, Alert, Modal } from 'antd'
import { 
  SettingOutlined,
  ApiOutlined,
  FileTextOutlined,
  SecurityScanOutlined,
  DatabaseOutlined,
  UserOutlined,
  BellOutlined,
  BarChartOutlined
} from '@ant-design/icons'
import ThirdPartyDataIntegration from './ThirdPartyDataIntegration'
import InstitutionManagement from './InstitutionManagement'
import DataAuthorization from './DataAuthorization'
import ExceptionDataManagement from './ExceptionDataManagement'
import SystemSettings from './SystemSettings'
import Dashboard from '../Dashboard'
import './AdminWorkbench.css'

const { TabPane } = Tabs

const AdminWorkbench = () => {
  const [notifications] = useState([
    { id: 1, type: 'warning', message: '有2个数据源同步失败，需要处理' },
    { id: 2, type: 'info', message: '系统维护通知：今晚22:00-23:00进行系统升级' },
    { id: 3, type: 'success', message: '新增5家机构入驻申请待审核' }
  ])

  const QuickStats = () => {
    const stats = [
      { title: '数据源总数', value: 12, suffix: '个' },
      { title: '活跃机构', value: 45, suffix: '家' },
      { title: '本月数据授权', value: 156, suffix: '次' },
      { title: '异常数据', value: 8, suffix: '条' }
    ]

    return (
      <Row gutter={16} className="quick-stats">
        {stats.map((stat, index) => (
          <Col xs={12} sm={6} key={index}>
            <Card size="small">
              <Statistic
                title={stat.title}
                value={stat.value}
                suffix={stat.suffix}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        ))}
      </Row>
    )
  }

  const NotificationCenter = () => (
    <Card title="系统通知" className="notification-center">
      {notifications.map(notif => (
        <Alert
          key={notif.id}
          message={notif.message}
          type={notif.type}
          showIcon
          style={{ marginBottom: 8 }}
        />
      ))}
    </Card>
  )

  return (
    <div className="admin-workbench">
      <div className="admin-header">
        <h2>系统管理员工作台</h2>
        <Space>
          <Button type="primary" icon={<SettingOutlined />}>
            系统设置
          </Button>
          <Button icon={<BarChartOutlined />} onClick={() => {
            console.log('运营看板按钮被点击');
            alert('运营看板功能已启用，将跳转到数据可视化页面');
          }}>
            运营看板
          </Button>
        </Space>
      </div>

      <div className="admin-body">
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={18}>
            <QuickStats />
            <Tabs defaultActiveKey="1" type="card" className="admin-tabs">
              <TabPane 
                tab={<span><ApiOutlined />第三方数据对接</span>} 
                key="1"
              >
                <ThirdPartyDataIntegration />
              </TabPane>
              
              <TabPane 
                tab={<span><DatabaseOutlined />机构入驻管理</span>} 
                key="2"
              >
                <InstitutionManagement />
              </TabPane>
              
              <TabPane 
                tab={<span><FileTextOutlined />数据授权管理</span>} 
                key="3"
              >
                <DataAuthorization />
              </TabPane>
              
              <TabPane 
                tab={<span><SecurityScanOutlined />异常数据处理</span>} 
                key="4"
              >
                <ExceptionDataManagement />
              </TabPane>
              
              <TabPane 
                tab={<span><SettingOutlined />系统设置</span>} 
                key="5"
              >
                <SystemSettings />
              </TabPane>
            </Tabs>
          </Col>
          
          <Col xs={24} lg={6}>
            <NotificationCenter />
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default AdminWorkbench