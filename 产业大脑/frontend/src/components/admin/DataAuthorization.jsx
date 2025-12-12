import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Select, 
  Switch, 
  message, 
  Space, 
  Tag, 
  Row, 
  Col,
  Tabs,
  Descriptions,
  Input,
  DatePicker,
  Checkbox,
  Alert
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  DatabaseOutlined
} from '@ant-design/icons'
import moment from 'moment'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs
const { RangePicker } = DatePicker

const DataAuthorization = () => {
  // 状态管理
  const [authorizations, setAuthorizations] = useState([])
  const [authorizationRequests, setAuthorizationRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState(null)
  const [currentDetail, setCurrentDetail] = useState(null)
  const [activeTab, setActiveTab] = useState('1')
  const [form] = Form.useForm()

  // 数据类型
  const dataTypes = [
    { id: 'financial', name: '财务数据', icon: <FileTextOutlined /> },
    { id: 'operational', name: '运营数据', icon: <DatabaseOutlined /> },
    { id: 'transaction', name: '交易数据', icon: <FileTextOutlined /> },
    { id: 'supply', name: '供应链数据', icon: <DatabaseOutlined /> }
  ]

  // 权限级别
  const permissionLevels = [
    { id: 'read', name: '只读' },
    { id: 'write', name: '读写' },
    { id: 'admin', name: '管理员' }
  ]

  // 初始化数据
  useEffect(() => {
    fetchAuthorizations()
    fetchAuthorizationRequests()
  }, [])

  // 获取授权列表
  const fetchAuthorizations = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/data-authorization')
      // setAuthorizations(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 1,
          requester: '中国工商银行',
          dataType: 'financial',
          dataScope: '企业财务报表、税务信息',
          permissionLevel: 'read',
          status: 'active',
          startDate: '2023-06-01',
          endDate: '2024-06-01',
          purpose: '风险评估与信贷审批',
          approvedBy: '管理员',
          approvedDate: '2023-05-28'
        },
        {
          id: 2,
          requester: '建设银行分行',
          dataType: 'transaction',
          dataScope: '交易流水、合同信息',
          permissionLevel: 'read',
          status: 'active',
          startDate: '2023-07-15',
          endDate: '2024-07-15',
          purpose: '融资申请审核',
          approvedBy: '管理员',
          approvedDate: '2023-07-10'
        },
        {
          id: 3,
          requester: '华为技术有限公司',
          dataType: 'supply',
          dataScope: '供应商信息、采购记录',
          permissionLevel: 'write',
          status: 'expired',
          startDate: '2023-01-01',
          endDate: '2023-12-31',
          purpose: '供应链协同管理',
          approvedBy: '管理员',
          approvedDate: '2022-12-25'
        }
      ]
      setAuthorizations(mockData)
    } catch (error) {
      message.error('获取授权列表失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取待审核申请
  const fetchAuthorizationRequests = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/data-authorization/pending')
      // setAuthorizationRequests(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 101,
          requester: '农业银行',
          dataType: 'financial',
          dataScope: '企业财务报表',
          permissionLevel: 'read',
          purpose: '客户信用评估',
          requestDate: '2023-12-08',
          expectedDuration: '6个月',
          contactPerson: '李经理',
          contactPhone: '13800138000',
          justification: '需要对企业客户进行信用评估，以便提供更好的金融服务'
        },
        {
          id: 102,
          requester: '招商银行',
          dataType: 'operational',
          dataScope: '企业运营数据',
          permissionLevel: 'read',
          purpose: '行业分析报告',
          requestDate: '2023-12-09',
          expectedDuration: '3个月',
          contactPerson: '王主管',
          contactPhone: '13900139000',
          justification: '用于生成行业分析报告，为银行决策提供数据支持'
        }
      ]
      setAuthorizationRequests(mockData)
    } catch (error) {
      message.error('获取待审核申请失败')
    } finally {
      setLoading(false)
    }
  }

  // 审核授权申请
  const handleApproveRequest = async (id, approved, duration = null) => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // await axios.post(`/api/data-authorization/approve/${id}`, { 
      //   approved, 
      //   duration,
      //   approvedBy: '当前用户'
      // })
      
      message.success(approved ? '授权申请已通过' : '授权申请已拒绝')
      fetchAuthorizationRequests()
      fetchAuthorizations()
    } catch (error) {
      message.error('操作失败')
    } finally {
      setLoading(false)
    }
  }

  // 打开新增/编辑对话框
  const openModal = (record = null) => {
    setCurrentRecord(record)
    if (record) {
      // 处理日期范围
      if (record.startDate && record.endDate) {
        form.setFieldsValue({
          ...record,
          dateRange: [moment(record.startDate), moment(record.endDate)]
        })
      } else {
        form.setFieldsValue(record)
      }
    } else {
      form.resetFields()
    }
    setModalVisible(true)
  }

  // 保存授权信息
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      
      // 处理日期范围
      if (values.dateRange) {
        values.startDate = values.dateRange[0].format('YYYY-MM-DD')
        values.endDate = values.dateRange[1].format('YYYY-MM-DD')
        delete values.dateRange
      }
      
      setLoading(true)
      
      // 实际项目中这里会调用API
      if (currentRecord) {
        // await axios.put(`/api/data-authorization/${currentRecord.id}`, {
        //   ...values,
        //   approvedBy: '当前用户',
        //   approvedDate: moment().format('YYYY-MM-DD')
        // })
      } else {
        // await axios.post('/api/data-authorization', {
        //   ...values,
        //   approvedBy: '当前用户',
        //   approvedDate: moment().format('YYYY-MM-DD')
        // })
      }
      
      message.success(currentRecord ? '更新成功' : '添加成功')
      setModalVisible(false)
      fetchAuthorizations()
    } catch (error) {
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  // 查看详情
  const viewDetail = (record) => {
    setCurrentDetail(record)
    setDetailVisible(true)
  }

  // 删除授权
  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个数据授权吗？',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.delete(`/api/data-authorization/${id}`)
          message.success('删除成功')
          fetchAuthorizations()
        } catch (error) {
          message.error('删除失败')
        }
      }
    })
  }

  // 获取数据类型信息
  const getDataTypeInfo = (type) => {
    return dataTypes.find(item => item.id === type) || {}
  }

  // 获取权限级别信息
  const getPermissionLevelInfo = (level) => {
    return permissionLevels.find(item => item.id === level) || {}
  }

  // 授权列表表格列
  const authorizationColumns = [
    {
      title: '申请方',
      dataIndex: 'requester',
      key: 'requester',
    },
    {
      title: '数据类型',
      dataIndex: 'dataType',
      key: 'dataType',
      render: (type) => {
        const typeInfo = getDataTypeInfo(type)
        return (
          <Space>
            {typeInfo.icon}
            <span>{typeInfo.name}</span>
          </Space>
        )
      }
    },
    {
      title: '权限级别',
      dataIndex: 'permissionLevel',
      key: 'permissionLevel',
      render: (level) => {
        const levelInfo = getPermissionLevelInfo(level)
        return (
          <Tag color={
            level === 'admin' ? 'red' : 
            level === 'write' ? 'orange' : 'blue'
          }>
            {levelInfo.name}
          </Tag>
        )
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusConfig = {
          'active': { color: 'success', icon: <CheckCircleOutlined />, text: '有效' },
          'expired': { color: 'error', icon: <ExclamationCircleOutlined />, text: '已过期' },
          'revoked': { color: 'warning', icon: <ClockCircleOutlined />, text: '已撤销' }
        }
        const config = statusConfig[status] || { color: 'default', icon: null, text: '未知' }
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        )
      }
    },
    {
      title: '有效期',
      key: 'validity',
      render: (_, record) => `${record.startDate} 至 ${record.endDate}`
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => viewDetail(record)}
          >
            查看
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

  // 待审核申请表格列
  const requestColumns = [
    {
      title: '申请方',
      dataIndex: 'requester',
      key: 'requester',
    },
    {
      title: '数据类型',
      dataIndex: 'dataType',
      key: 'dataType',
      render: (type) => {
        const typeInfo = getDataTypeInfo(type)
        return (
          <Space>
            {typeInfo.icon}
            <span>{typeInfo.name}</span>
          </Space>
        )
      }
    },
    {
      title: '权限级别',
      dataIndex: 'permissionLevel',
      key: 'permissionLevel',
      render: (level) => {
        const levelInfo = getPermissionLevelInfo(level)
        return (
          <Tag color={
            level === 'admin' ? 'red' : 
            level === 'write' ? 'orange' : 'blue'
          }>
            {levelInfo.name}
          </Tag>
        )
      }
    },
    {
      title: '申请日期',
      dataIndex: 'requestDate',
      key: 'requestDate',
    },
    {
      title: '联系人',
      dataIndex: 'contactPerson',
      key: 'contactPerson',
    },
    {
      title: '联系电话',
      dataIndex: 'contactPhone',
      key: 'contactPhone',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            size="small" 
            icon={<CheckCircleOutlined />}
            onClick={() => handleApproveRequest(record.id, true)}
            loading={loading}
          >
            通过
          </Button>
          <Button 
            danger 
            size="small" 
            icon={<ExclamationCircleOutlined />}
            onClick={() => handleApproveRequest(record.id, false)}
            loading={loading}
          >
            拒绝
          </Button>
        </Space>
      )
    }
  ]

  return (
    <div className="data-authorization">
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="授权列表" key="1">
          <Card 
            title="数据授权管理" 
            extra={
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => openModal()}
              >
                添加授权
              </Button>
            }
          >
            <Table
              columns={authorizationColumns}
              dataSource={authorizations}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
        
        <TabPane tab={`待审核申请 ${authorizationRequests.length > 0 ? `(${authorizationRequests.length})` : ''}`} key="2">
          <Card title="数据授权申请审核">
            <Table
              columns={requestColumns}
              dataSource={authorizationRequests}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* 新增/编辑对话框 */}
      <Modal
        title={currentRecord ? '编辑授权' : '添加授权'}
        visible={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={700}
        confirmLoading={loading}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="requester"
                label="申请方"
                rules={[{ required: true, message: '请输入申请方名称' }]}
              >
                <Select placeholder="请选择或输入申请方" showSearch allowClear>
                  <Option value="中国工商银行">中国工商银行</Option>
                  <Option value="建设银行分行">建设银行分行</Option>
                  <Option value="华为技术有限公司">华为技术有限公司</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="dataType"
                label="数据类型"
                rules={[{ required: true, message: '请选择数据类型' }]}
              >
                <Select placeholder="请选择数据类型">
                  {dataTypes.map(type => (
                    <Option key={type.id} value={type.id}>
                      <Space>
                        {type.icon}
                        {type.name}
                      </Space>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="dataScope"
            label="数据范围"
            rules={[{ required: true, message: '请输入数据范围' }]}
          >
            <Input placeholder="例如：企业财务报表、税务信息" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="permissionLevel"
                label="权限级别"
                rules={[{ required: true, message: '请选择权限级别' }]}
              >
                <Select placeholder="请选择权限级别">
                  {permissionLevels.map(level => (
                    <Option key={level.id} value={level.id}>
                      {level.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="dateRange"
                label="有效期"
                rules={[{ required: true, message: '请选择有效期' }]}
              >
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="purpose"
            label="使用目的"
            rules={[{ required: true, message: '请输入使用目的' }]}
          >
            <TextArea rows={3} placeholder="请详细说明数据使用目的" />
          </Form.Item>
          
          {currentRecord && (
            <Alert
              message="注意"
              description="修改授权可能会影响已有系统的数据访问权限，请谨慎操作。"
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
        </Form>
      </Modal>

      {/* 详情对话框 */}
      <Modal
        title="授权详情"
        visible={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        {currentDetail && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="申请方" span={2}>
              {currentDetail.requester}
            </Descriptions.Item>
            <Descriptions.Item label="数据类型">
              <Space>
                {getDataTypeInfo(currentDetail.dataType).icon}
                {getDataTypeInfo(currentDetail.dataType).name}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="权限级别">
              <Tag color={
                currentDetail.permissionLevel === 'admin' ? 'red' : 
                currentDetail.permissionLevel === 'write' ? 'orange' : 'blue'
              }>
                {getPermissionLevelInfo(currentDetail.permissionLevel).name}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="数据范围" span={2}>
              {currentDetail.dataScope}
            </Descriptions.Item>
            <Descriptions.Item label="有效期" span={2}>
              {currentDetail.startDate} 至 {currentDetail.endDate}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={
                currentDetail.status === 'active' ? 'success' : 
                currentDetail.status === 'expired' ? 'error' : 'warning'
              }>
                {
                  currentDetail.status === 'active' ? '有效' :
                  currentDetail.status === 'expired' ? '已过期' : '已撤销'
                }
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="批准人">
              {currentDetail.approvedBy}
            </Descriptions.Item>
            <Descriptions.Item label="批准日期">
              {currentDetail.approvedDate}
            </Descriptions.Item>
            <Descriptions.Item label="使用目的" span={2}>
              {currentDetail.purpose}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}

export default DataAuthorization