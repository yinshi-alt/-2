import React, { useState, useEffect } from 'react'
import { Card, Tabs, Button, Space, Badge, Row, Col, Statistic, Alert, Grid } from 'antd'
import { 
  UserOutlined, 
  BankOutlined, 
  CrownOutlined, 
  FileTextOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  SettingOutlined,
  EyeOutlined,
  BellOutlined,
  BarChartOutlined
} from '@ant-design/icons'
import { useSearchParams } from 'react-router-dom'
import DataUpload from '../enterprise/DataUpload'
import FinancingApplication from '../enterprise/FinancingApplication'
import ProgressQuery from '../enterprise/ProgressQuery'
import DataVerification from '../bank/DataVerification'
import LendingOperation from '../bank/LendingOperation'
import RiskLevelView from '../bank/RiskLevelView'
import RiskDashboard from '../bank/RiskDashboard'
import ContractTrigger from '../core-enterprise/ContractTrigger'
import RecordQuery from '../core-enterprise/RecordQuery'
import RuleConfig from '../core-enterprise/RuleConfig'
import Dashboard from './Dashboard'
import AdminPanel from './admin/AdminWorkbench'
import './Workbench.css'

const { TabPane } = Tabs

const Workbench = () => {
  const [searchParams] = useSearchParams()
  const [activeRole, setActiveRole] = useState('enterprise')
  const screens = Grid.useBreakpoint()
  
  // 根据URL参数设置默认角色
  useEffect(() => {
    const role = searchParams.get('role')
    if (role && ['enterprise', 'bank', 'core-enterprise'].includes(role)) {
      setActiveRole(role)
    }
  }, [searchParams])
  const [notifications] = useState([
    { id: 1, type: 'warning', message: '您有3个融资申请待审批' },
    { id: 2, type: 'info', message: '新的数据上传已通过验证' }
  ])

  const roleMenu = [
    { key: 'enterprise', title: '企业端', icon: <UserOutlined /> },
    { key: 'bank', title: '银行端', icon: <BankOutlined /> },
    { key: 'core-enterprise', title: '核心企业', icon: <CrownOutlined /> },
    { key: 'admin', title: '管理员', icon: <SettingOutlined /> }
  ]

  const QuickStats = ({ role }) => {
    const stats = {
      enterprise: [
        { title: '本月融资申请', value: 3, suffix: '笔' },
        { title: '待处理事项', value: 5, suffix: '项' },
        { title: '数据上传次数', value: 12, suffix: '次' }
      ],
      bank: [
        { title: '待审核申请', value: 8, suffix: '笔' },
        { title: '本月放款', value: 2, suffix: '笔' },
        { title: '风险评估', value: 15, suffix: '个' },
        { title: '平均风险评分', value: 78, suffix: '分' }
      ],
      'core-enterprise': [
        { title: '活跃合约', value: 4, suffix: '个' },
        { title: '本月交易', value: 24, suffix: '笔' },
        { title: '规则配置', value: 12, suffix: '条' }
      ],
      admin: [
        { title: '数据源总数', value: 12, suffix: '个' },
        { title: '活跃机构', value: 45, suffix: '家' },
        { title: '本月数据授权', value: 156, suffix: '次' },
        { title: '异常数据', value: 8, suffix: '条' }
      ]
    }

    return (
      <Row gutter={16} className="quick-stats">
        {stats[role].map((stat, index) => (
          <Col span={8} key={index}>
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
    <Card title="通知中心" className="notification-center">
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

  const EnterpriseWorkbench = () => (
    <div className="workbench-content">
      <QuickStats role="enterprise" />
      <Tabs defaultActiveKey="1" type="card" className="workbench-tabs">
        <TabPane tab={<span><UploadOutlined />数据上传</span>} key="1">
          <DataUpload />
        </TabPane>
        <TabPane tab={<span><FileTextOutlined />融资申请</span>} key="2">
          <FinancingApplication />
        </TabPane>
        <TabPane tab={<span><EyeOutlined />进度查询</span>} key="3">
          <ProgressQuery />
        </TabPane>
        <TabPane tab={<span><BarChartOutlined />数据可视化</span>} key="4">
          <Dashboard title="企业数据分析看板" type="case" />
        </TabPane>
      </Tabs>
    </div>
  )

  const BankWorkbench = () => (
    <div className="workbench-content">
      <QuickStats role="bank" />
      <Tabs defaultActiveKey="1" type="card" className="workbench-tabs">
        <TabPane tab={<span><CheckCircleOutlined />数据核验</span>} key="1">
          <DataVerification />
        </TabPane>
        <TabPane tab={<span><BankOutlined />融资审核</span>} key="2">
          <LendingOperation />
        </TabPane>
        <TabPane tab={<span><CheckCircleOutlined />风险评估</span>} key="3">
          <RiskLevelView />
        </TabPane>
        <TabPane tab={<span><BarChartOutlined />风控看板</span>} key="4">
          <Dashboard title="风控数据分析看板" type="risk" />
        </TabPane>
      </Tabs>
    </div>
  )

  const CoreEnterpriseWorkbench = () => (
    <div className="workbench-content">
      <QuickStats role="core-enterprise" />
      <Tabs defaultActiveKey="1" type="card" className="workbench-tabs">
        <TabPane tab={<span><FileTextOutlined />合约触发</span>} key="1">
          <ContractTrigger />
        </TabPane>
        <TabPane tab={<span><EyeOutlined />记录查询</span>} key="2">
          <RecordQuery />
        </TabPane>
        <TabPane tab={<span><SettingOutlined />规则配置</span>} key="3">
          <RuleConfig />
        </TabPane>
        <TabPane tab={<span><BarChartOutlined />数据可视化</span>} key="4">
          <Dashboard title="核心企业数据分析看板" type="case" />
        </TabPane>
      </Tabs>
    </div>
  )

  const AdminPanelWorkbench = () => (
    <div className="workbench-content">
      <QuickStats role="admin" />
      <AdminPanel />
    </div>
  )

  return (
    <div className="workbench">
      <div className="role-selector">
        <Space size={screens.sm ? "large" : "small"} wrap={true}>
          {roleMenu.map(role => (
            <Button
              key={role.key}
              type={activeRole === role.key ? 'primary' : 'default'}
              icon={role.icon}
              size={screens.sm ? "large" : "middle"}
              onClick={() => setActiveRole(role.key)}
              block={!screens.sm}
            >
              {role.title}
            </Button>
          ))}
        </Space>
      </div>

      <div className="workbench-body">
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={18}>
            {activeRole === 'enterprise' && <EnterpriseWorkbench />}
            {activeRole === 'bank' && <BankWorkbench />}
            {activeRole === 'core-enterprise' && <CoreEnterpriseWorkbench />}
            {activeRole === 'admin' && <AdminPanelWorkbench />}
          </Col>
          <Col xs={24} lg={6}>
            <NotificationCenter />
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default Workbench