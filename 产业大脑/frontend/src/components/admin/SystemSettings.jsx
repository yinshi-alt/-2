import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Switch, 
  Select, 
  message, 
  Row, 
  Col,
  Tabs,
  InputNumber,
  Space,
  Alert,
  Divider,
  Upload,
  Table,
  Modal,
  Tag
} from 'antd'
import { 
  SettingOutlined,
  SecurityScanOutlined,
  DatabaseOutlined,
  UserOutlined,
  BellOutlined,
  FileTextOutlined,
  UploadOutlined,
  SaveOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import moment from 'moment'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs

const SystemSettings = () => {
  // 状态管理
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('1')
  const [systemConfig, setSystemConfig] = useState({})
  const [securityConfig, setSecurityConfig] = useState({})
  const [notificationConfig, setNotificationConfig] = useState({})
  const [backupList, setBackupList] = useState([])
  const [systemLogs, setSystemLogs] = useState([])
  const [systemForm] = Form.useForm()
  const [securityForm] = Form.useForm()
  const [notificationForm] = Form.useForm()

  // 初始化配置
  useEffect(() => {
    fetchSystemConfig()
    fetchSecurityConfig()
    fetchNotificationConfig()
    fetchBackupList()
    fetchSystemLogs()
  }, [])

  // 获取系统配置
  const fetchSystemConfig = async () => {
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/system/config')
      // setSystemConfig(response.data)
      
      // 模拟数据
      const mockConfig = {
        systemName: '区块链产业大脑平台',
        version: '2.1.0',
        maintenanceMode: false,
        enableRegistration: true,
        maxFileSize: 10,
        sessionTimeout: 30,
        defaultLanguage: 'zh-CN',
        timezone: 'Asia/Shanghai',
        logLevel: 'info'
      }
      setSystemConfig(mockConfig)
      systemForm.setFieldsValue(mockConfig)
    } catch (error) {
      message.error('获取系统配置失败')
    }
  }

  // 获取安全配置
  const fetchSecurityConfig = async () => {
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/security/config')
      // setSecurityConfig(response.data)
      
      // 模拟数据
      const mockConfig = {
        enableTwoFactorAuth: true,
        passwordMinLength: 8,
        passwordRequireSpecialChar: true,
        passwordExpireDays: 90,
        maxLoginAttempts: 5,
        lockoutDuration: 30,
        enableIPWhitelist: false,
        ipWhitelist: '',
        dataEncryption: true,
        auditLogRetention: 180
      }
      setSecurityConfig(mockConfig)
      securityForm.setFieldsValue(mockConfig)
    } catch (error) {
      message.error('获取安全配置失败')
    }
  }

  // 获取通知配置
  const fetchNotificationConfig = async () => {
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/notification/config')
      // setNotificationConfig(response.data)
      
      // 模拟数据
      const mockConfig = {
        emailNotifications: true,
        smsNotifications: false,
        webhookUrl: '',
        smtpServer: 'smtp.example.com',
        smtpPort: 587,
        smtpUsername: 'noreply@example.com',
        smtpPassword: '',
        emailFrom: 'noreply@example.com',
        templates: {
          newRegistration: true,
          passwordReset: true,
          dataChange: true,
          systemAlert: true
        }
      }
      setNotificationConfig(mockConfig)
      notificationForm.setFieldsValue(mockConfig)
    } catch (error) {
      message.error('获取通知配置失败')
    }
  }

  // 获取备份列表
  const fetchBackupList = async () => {
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/system/backup')
      // setBackupList(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 1,
          filename: 'backup_20231210_020000.sql',
          size: '125.6 MB',
          type: '自动备份',
          createTime: '2023-12-10 02:00:00',
          status: 'completed',
          creator: '系统'
        },
        {
          id: 2,
          filename: 'backup_20231209_020000.sql',
          size: '124.8 MB',
          type: '自动备份',
          createTime: '2023-12-09 02:00:00',
          status: 'completed',
          creator: '系统'
        },
        {
          id: 3,
          filename: 'manual_backup_20231208.sql',
          size: '125.1 MB',
          type: '手动备份',
          createTime: '2023-12-08 15:30:00',
          status: 'completed',
          creator: '管理员'
        }
      ]
      setBackupList(mockData)
    } catch (error) {
      message.error('获取备份列表失败')
    }
  }

  // 获取系统日志
  const fetchSystemLogs = async () => {
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/system/logs')
      // setSystemLogs(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 1,
          level: 'info',
          message: '系统启动成功',
          timestamp: '2023-12-11 09:00:00',
          module: '系统',
          user: '系统'
        },
        {
          id: 2,
          level: 'warning',
          message: '数据同步延迟',
          timestamp: '2023-12-11 08:45:00',
          module: '数据同步',
          user: '系统'
        },
        {
          id: 3,
          level: 'error',
          message: '数据库连接失败',
          timestamp: '2023-12-11 08:30:00',
          module: '数据库',
          user: '系统'
        }
      ]
      setSystemLogs(mockData)
    } catch (error) {
      message.error('获取系统日志失败')
    }
  }

  // 保存系统配置
  const saveSystemConfig = async () => {
    try {
      const values = await systemForm.validateFields()
      setLoading(true)
      
      // 实际项目中这里会调用API
      // await axios.post('/api/system/config', values)
      
      message.success('系统配置保存成功')
      setSystemConfig(values)
    } catch (error) {
      message.error('保存系统配置失败')
    } finally {
      setLoading(false)
    }
  }

  // 保存安全配置
  const saveSecurityConfig = async () => {
    try {
      const values = await securityForm.validateValues()
      setLoading(true)
      
      // 实际项目中这里会调用API
      // await axios.post('/api/security/config', values)
      
      message.success('安全配置保存成功')
      setSecurityConfig(values)
    } catch (error) {
      message.error('保存安全配置失败')
    } finally {
      setLoading(false)
    }
  }

  // 保存通知配置
  const saveNotificationConfig = async () => {
    try {
      const values = await notificationForm.validateFields()
      setLoading(true)
      
      // 实际项目中这里会调用API
      // await axios.post('/api/notification/config', values)
      
      message.success('通知配置保存成功')
      setNotificationConfig(values)
    } catch (error) {
      message.error('保存通知配置失败')
    } finally {
      setLoading(false)
    }
  }

  // 创建备份
  const createBackup = async () => {
    Modal.confirm({
      title: '确认备份',
      content: '确定要创建系统备份吗？这可能需要几分钟时间。',
      onOk: async () => {
        setLoading(true)
        try {
          // 实际项目中这里会调用API
          // await axios.post('/api/system/backup')
          
          message.success('备份任务已创建，正在后台执行')
          fetchBackupList()
        } catch (error) {
          message.error('创建备份失败')
        } finally {
          setLoading(false)
        }
      }
    })
  }

  // 恢复备份
  const restoreBackup = (id) => {
    Modal.confirm({
      title: '确认恢复',
      content: '恢复备份将覆盖当前数据，此操作不可逆，确定继续吗？',
      okText: '确认恢复',
      okType: 'danger',
      onOk: async () => {
        setLoading(true)
        try {
          // 实际项目中这里会调用API
          // await axios.post(`/api/system/restore/${id}`)
          
          message.success('备份恢复任务已创建，系统将在维护完成后重启')
          fetchBackupList()
        } catch (error) {
          message.error('恢复备份失败')
        } finally {
          setLoading(false)
        }
      }
    })
  }

  // 删除备份
  const deleteBackup = (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个备份吗？',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.delete(`/api/system/backup/${id}`)
          
          message.success('备份删除成功')
          fetchBackupList()
        } catch (error) {
          message.error('删除备份失败')
        }
      }
    })
  }

  // 清理日志
  const clearLogs = () => {
    Modal.confirm({
      title: '确认清理',
      content: '确定要清理旧日志吗？此操作不可逆。',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.post('/api/system/clear-logs')
          
          message.success('日志清理成功')
          fetchSystemLogs()
        } catch (error) {
          message.error('清理日志失败')
        }
      }
    })
  }

  // 备份列表表格列
  const backupColumns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={type === '自动备份' ? 'blue' : 'green'}>
          {type}
        </Tag>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'completed' ? 'success' : 'processing'}>
          {status === 'completed' ? '完成' : '进行中'}
        </Tag>
      )
    },
    {
      title: '创建者',
      dataIndex: 'creator',
      key: 'creator',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            size="small" 
            type="primary"
            onClick={() => restoreBackup(record.id)}
          >
            恢复
          </Button>
          <Button 
            size="small" 
            danger
            onClick={() => deleteBackup(record.id)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ]

  // 系统日志表格列
  const logColumns = [
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      width: 80,
      render: (level) => {
        const levelConfig = {
          info: { color: 'blue', icon: <FileTextOutlined /> },
          warning: { color: 'orange', icon: <ExclamationCircleOutlined /> },
          error: { color: 'red', icon: <ExclamationCircleOutlined /> },
          success: { color: 'green', icon: <CheckCircleOutlined /> }
        }
        const config = levelConfig[level] || { color: 'default', icon: null }
        return (
          <Tag color={config.color} icon={config.icon}>
            {level.toUpperCase()}
          </Tag>
        )
      }
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
    },
    {
      title: '模块',
      dataIndex: 'module',
      key: 'module',
      width: 100,
    },
    {
      title: '用户',
      dataIndex: 'user',
      key: 'user',
      width: 100,
    },
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 160,
    }
  ]

  return (
    <div className="system-settings">
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane 
          tab={
            <span>
              <SettingOutlined />
              系统配置
            </span>
          } 
          key="1"
        >
          <Card>
            <Form
              form={systemForm}
              layout="vertical"
              onFinish={saveSystemConfig}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="systemName"
                    label="系统名称"
                    rules={[{ required: true, message: '请输入系统名称' }]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="version"
                    label="系统版本"
                  >
                    <Input disabled />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="maxFileSize"
                    label="最大文件大小(MB)"
                    rules={[{ required: true, message: '请输入最大文件大小' }]}
                  >
                    <InputNumber min={1} max={100} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="sessionTimeout"
                    label="会话超时时间(分钟)"
                    rules={[{ required: true, message: '请输入会话超时时间' }]}
                  >
                    <InputNumber min={5} max={480} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="defaultLanguage"
                    label="默认语言"
                    rules={[{ required: true, message: '请选择默认语言' }]}
                  >
                    <Select>
                      <Option value="zh-CN">简体中文</Option>
                      <Option value="en-US">English</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="timezone"
                    label="时区"
                    rules={[{ required: true, message: '请选择时区' }]}
                  >
                    <Select>
                      <Option value="Asia/Shanghai">Asia/Shanghai</Option>
                      <Option value="UTC">UTC</Option>
                      <Option value="America/New_York">America/New_York</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="maintenanceMode"
                    label="维护模式"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enableRegistration"
                    label="允许注册"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="允许" unCheckedChildren="禁止" />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<SaveOutlined />}
                  loading={loading}
                >
                  保存配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <SecurityScanOutlined />
              安全配置
            </span>
          } 
          key="2"
        >
          <Card>
            <Form
              form={securityForm}
              layout="vertical"
              onFinish={saveSecurityConfig}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="passwordMinLength"
                    label="密码最小长度"
                    rules={[{ required: true, message: '请输入密码最小长度' }]}
                  >
                    <InputNumber min={6} max={32} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="passwordExpireDays"
                    label="密码过期天数"
                    rules={[{ required: true, message: '请输入密码过期天数' }]}
                  >
                    <InputNumber min={0} max={365} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="maxLoginAttempts"
                    label="最大登录尝试次数"
                    rules={[{ required: true, message: '请输入最大登录尝试次数' }]}
                  >
                    <InputNumber min={3} max={10} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="lockoutDuration"
                    label="锁定时长(分钟)"
                    rules={[{ required: true, message: '请输入锁定时长' }]}
                  >
                    <InputNumber min={5} max={1440} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="enableTwoFactorAuth"
                    label="启用双因素认证"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="dataEncryption"
                    label="启用数据加密"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="passwordRequireSpecialChar"
                    label="密码必须包含特殊字符"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="必须" unCheckedChildren="可选" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enableIPWhitelist"
                    label="启用IP白名单"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item
                name="ipWhitelist"
                label="IP白名单"
              >
                <TextArea rows={4} placeholder="请输入IP地址，每行一个" />
              </Form.Item>
              
              <Form.Item
                name="auditLogRetention"
                label="审计日志保留天数"
                rules={[{ required: true, message: '请输入审计日志保留天数' }]}
              >
                <InputNumber min={7} max={730} style={{ width: '100%' }} />
              </Form.Item>
              
              <Alert
                message="安全提示"
                description="修改安全配置可能影响系统安全性和用户体验，请谨慎操作。"
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
              />
              
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<SaveOutlined />}
                  loading={loading}
                >
                  保存配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <BellOutlined />
              通知配置
            </span>
          } 
          key="3"
        >
          <Card>
            <Form
              form={notificationForm}
              layout="vertical"
              onFinish={saveNotificationConfig}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="emailNotifications"
                    label="邮件通知"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="smsNotifications"
                    label="短信通知"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                  </Form.Item>
                </Col>
              </Row>
              
              <Divider>SMTP配置</Divider>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="smtpServer"
                    label="SMTP服务器"
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="smtpPort"
                    label="SMTP端口"
                  >
                    <InputNumber min={1} max={65535} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="smtpUsername"
                    label="SMTP用户名"
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="smtpPassword"
                    label="SMTP密码"
                  >
                    <Input.Password />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item
                name="emailFrom"
                label="发件人邮箱"
                rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
              >
                <Input />
              </Form.Item>
              
              <Divider>Webhook配置</Divider>
              
              <Form.Item
                name="webhookUrl"
                label="Webhook URL"
              >
                <Input placeholder="请输入Webhook URL" />
              </Form.Item>
              
              <Divider>通知模板</Divider>
              
              <Form.Item
                name={['templates', 'newRegistration']}
                label="新用户注册"
                valuePropName="checked"
              >
                <Switch checkedChildren="启用" unCheckedChildren="禁用" />
              </Form.Item>
              
              <Form.Item
                name={['templates', 'passwordReset']}
                label="密码重置"
                valuePropName="checked"
              >
                <Switch checkedChildren="启用" unCheckedChildren="禁用" />
              </Form.Item>
              
              <Form.Item
                name={['templates', 'dataChange']}
                label="数据变更"
                valuePropName="checked"
              >
                <Switch checkedChildren="启用" unCheckedChildren="禁用" />
              </Form.Item>
              
              <Form.Item
                name={['templates', 'systemAlert']}
                label="系统告警"
                valuePropName="checked"
              >
                <Switch checkedChildren="启用" unCheckedChildren="禁用" />
              </Form.Item>
              
              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  icon={<SaveOutlined />}
                  loading={loading}
                >
                  保存配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <DatabaseOutlined />
              数据备份
            </span>
          } 
          key="4"
        >
          <Card 
            title="系统备份管理" 
            extra={
              <Button 
                type="primary" 
                icon={<UploadOutlined />}
                onClick={createBackup}
                loading={loading}
              >
                创建备份
              </Button>
            }
          >
            <Table
              columns={backupColumns}
              dataSource={backupList}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <FileTextOutlined />
              系统日志
            </span>
          } 
          key="5"
        >
          <Card 
            title="系统日志" 
            extra={
              <Button 
                danger
                onClick={clearLogs}
              >
                清理旧日志
              </Button>
            }
          >
            <Table
              columns={logColumns}
              dataSource={systemLogs}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
      </Tabs>
    </div>
  )
}

export default SystemSettings