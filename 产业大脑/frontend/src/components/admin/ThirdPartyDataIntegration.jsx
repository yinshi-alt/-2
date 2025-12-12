import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Select, 
  Switch, 
  message, 
  Space, 
  Tag, 
  Divider,
  Row, 
  Col,
  Tabs,
  Alert,
  Progress
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SyncOutlined, 
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ApiOutlined,
  DatabaseOutlined,
  CloudServerOutlined,
  FileSearchOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs

const ThirdPartyDataIntegration = () => {
  // 状态管理
  const [dataSource, setDataSource] = useState([])
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState(null)
  const [form] = Form.useForm()
  const [syncProgress, setSyncProgress] = useState(0)

  // 预定义的数据源类型
  const dataSourceTypes = [
    { 
      id: 'logistics', 
      name: '物流数据源', 
      icon: <DatabaseOutlined />,
      description: '对接物流公司API，获取货物运输、仓储信息',
      fields: [
        { name: 'apiKey', label: 'API密钥', type: 'input', required: true },
        { name: 'apiSecret', label: 'API密钥', type: 'password', required: true },
        { name: 'endpoint', label: 'API端点', type: 'input', required: true }
      ]
    },
    { 
      id: 'tax', 
      name: '税务数据源', 
      icon: <CloudServerOutlined />,
      description: '对接税务系统，获取企业纳税信息',
      fields: [
        { name: 'certificate', label: '证书', type: 'input', required: true },
        { name: 'taxId', label: '税号', type: 'input', required: true },
        { name: 'password', label: '密码', type: 'password', required: true }
      ]
    },
    { 
      id: 'industry', 
      name: '行业协会数据源', 
      icon: <ApiOutlined />,
      description: '对接行业协会，获取行业评级、标准信息',
      fields: [
        { name: 'memberId', label: '会员ID', type: 'input', required: true },
        { name: 'apiKey', label: 'API密钥', type: 'input', required: true },
        { name: 'organization', label: '组织机构', type: 'input', required: true }
      ]
    },
    { 
      id: 'enterprise', 
      name: '企业征信数据源', 
      icon: <FileSearchOutlined />,
      description: '对接企业征信系统，获取信用评级信息',
      fields: [
        { name: 'license', label: '许可证', type: 'input', required: true },
        { name: 'username', label: '用户名', type: 'input', required: true },
        { name: 'password', label: '密码', type: 'password', required: true }
      ]
    }
  ]

  // 初始化数据源列表
  useEffect(() => {
    fetchDataSource()
  }, [])

  // 获取数据源列表
  const fetchDataSource = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/third-party/data-sources')
      // setDataSource(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 1,
          name: '顺丰物流API',
          type: 'logistics',
          status: 'connected',
          lastSync: '2023-12-10 14:30:00',
          config: { apiKey: 'sf_***', endpoint: 'https://api.sf-express.com' },
          description: '顺丰物流数据对接'
        },
        {
          id: 2,
          name: '国家税务总局系统',
          type: 'tax',
          status: 'connected',
          lastSync: '2023-12-11 09:15:00',
          config: { certificate: 'tax_***', taxId: '91110101MA001234XY' },
          description: '税务系统数据对接'
        },
        {
          id: 3,
          name: '行业协会数据平台',
          type: 'industry',
          status: 'disconnected',
          lastSync: '2023-12-05 16:45:00',
          config: { memberId: 'member_***', organization: '中国制造业协会' },
          description: '行业协会数据对接'
        }
      ]
      setDataSource(mockData)
    } catch (error) {
      message.error('获取数据源列表失败')
    } finally {
      setLoading(false)
    }
  }

  // 同步数据源
  const handleSync = async (id) => {
    setSyncing(true)
    setSyncProgress(0)
    
    // 模拟同步进度
    const progressInterval = setInterval(() => {
      setSyncProgress(prev => {
        const newProgress = prev + 10
        if (newProgress >= 100) {
          clearInterval(progressInterval)
          setSyncing(false)
          message.success('数据同步完成')
          fetchDataSource() // 刷新列表
          return 100
        }
        return newProgress
      })
    }, 300)
    
    try {
      // 实际项目中这里会调用API
      // await axios.post(`/api/third-party/sync/${id}`)
    } catch (error) {
      clearInterval(progressInterval)
      setSyncing(false)
      message.error('数据同步失败')
    }
  }

  // 打开新增/编辑对话框
  const openModal = (record = null) => {
    setCurrentRecord(record)
    if (record) {
      form.setFieldsValue({
        name: record.name,
        type: record.type,
        description: record.description,
        status: record.status === 'connected',
        config: record.config
      })
    } else {
      form.resetFields()
    }
    setModalVisible(true)
  }

  // 保存数据源
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)
      
      // 实际项目中这里会调用API
      if (currentRecord) {
        // await axios.put(`/api/third-party/data-sources/${currentRecord.id}`, values)
      } else {
        // await axios.post('/api/third-party/data-sources', values)
      }
      
      message.success(currentRecord ? '更新成功' : '添加成功')
      setModalVisible(false)
      fetchDataSource()
    } catch (error) {
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  // 删除数据源
  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个数据源吗？',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.delete(`/api/third-party/data-sources/${id}`)
          message.success('删除成功')
          fetchDataSource()
        } catch (error) {
          message.error('删除失败')
        }
      }
    })
  }

  // 获取数据源类型信息
  const getDataSourceTypeInfo = (type) => {
    return dataSourceTypes.find(item => item.id === type) || {}
  }

  // 表格列定义
  const columns = [
    {
      title: '数据源名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const typeInfo = getDataSourceTypeInfo(type)
        return (
          <Space>
            {typeInfo.icon}
            <span>{typeInfo.name}</span>
          </Space>
        )
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'connected' ? 'success' : 'error'}>
          {status === 'connected' ? '已连接' : '未连接'}
        </Tag>
      )
    },
    {
      title: '最后同步',
      dataIndex: 'lastSync',
      key: 'lastSync',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            size="small" 
            icon={<SyncOutlined />}
            onClick={() => handleSync(record.id)}
            loading={syncing}
            disabled={record.status !== 'connected'}
          >
            同步
          </Button>
          <Button 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          >
            编辑
          </Button>
          <Button 
            size="small" 
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ]

  // 根据选择的数据源类型渲染配置表单
  const renderConfigForm = () => {
    const type = form.getFieldValue('type')
    const typeInfo = getDataSourceTypeInfo(type)
    
    if (!typeInfo.fields) return null
    
    return (
      <div>
        <Alert
          message={typeInfo.description}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        {typeInfo.fields.map(field => (
          <Form.Item
            key={field.name}
            name={['config', field.name]}
            label={field.label}
            rules={[{ required: field.required, message: `请输入${field.label}` }]}
          >
            {field.type === 'password' ? (
              <Input.Password />
            ) : field.type === 'textarea' ? (
              <TextArea rows={4} />
            ) : (
              <Input />
            )}
          </Form.Item>
        ))}
      </div>
    )
  }

  return (
    <div className="third-party-data-integration">
      <Card 
        title="第三方数据源管理" 
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => openModal()}
          >
            添加数据源
          </Button>
        }
      >
        <Tabs defaultActiveKey="1">
          <TabPane tab="数据源管理" key="1">
            <Table
              columns={columns}
              dataSource={dataSource}
              rowKey="id"
              loading={loading}
              pagination={false}
            />
          </TabPane>
          
          <TabPane tab="数据源类型" key="2">
            <Row gutter={[16, 16]}>
              {dataSourceTypes.map(type => (
                <Col xs={24} sm={12} md={6} key={type.id}>
                  <Card hoverable>
                    <div style={{ textAlign: 'center', marginBottom: 16 }}>
                      <div style={{ fontSize: 24, marginBottom: 8 }}>
                        {type.icon}
                      </div>
                      <h4>{type.name}</h4>
                    </div>
                    <p>{type.description}</p>
                  </Card>
                </Col>
              ))}
            </Row>
          </TabPane>
        </Tabs>

        {/* 同步进度显示 */}
        {syncing && (
          <Card title="数据同步中..." style={{ marginTop: 16 }}>
            <Progress percent={syncProgress} />
            <p style={{ marginTop: 8 }}>
              正在从数据源同步最新数据，请稍候...
            </p>
          </Card>
        )}
      </Card>

      {/* 新增/编辑对话框 */}
      <Modal
        title={currentRecord ? '编辑数据源' : '添加数据源'}
        visible={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={600}
        confirmLoading={loading}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="数据源名称"
            rules={[{ required: true, message: '请输入数据源名称' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="type"
            label="数据源类型"
            rules={[{ required: true, message: '请选择数据源类型' }]}
          >
            <Select 
              placeholder="请选择数据源类型"
              onChange={() => {
                // 切换类型时清空配置
                form.setFieldsValue({ config: {} })
              }}
            >
              {dataSourceTypes.map(type => (
                <Option key={type.id} value={type.id}>
                  <Space>
                    {type.icon}
                    {type.name}
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={2} />
          </Form.Item>
          
          <Divider>配置信息</Divider>
          
          {renderConfigForm()}
        </Form>
      </Modal>
    </div>
  )
}

export default ThirdPartyDataIntegration