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
  Row, 
  Col,
  Tabs,
  Descriptions,
  Badge
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  CheckOutlined, 
  CloseOutlined,
  EyeOutlined,
  BankOutlined,
  UserOutlined,
  CrownOutlined
} from '@ant-design/icons'
import moment from 'moment'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs

const InstitutionManagement = () => {
  // 状态管理
  const [institutions, setInstitutions] = useState([])
  const [pendingApplications, setPendingApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState(null)
  const [currentDetail, setCurrentDetail] = useState(null)
  const [activeTab, setActiveTab] = useState('1')
  const [form] = Form.useForm()

  // 机构类型
  const institutionTypes = [
    { id: 'bank', name: '银行', icon: <BankOutlined /> },
    { id: 'enterprise', name: '企业', icon: <UserOutlined /> },
    { id: 'core', name: '核心企业', icon: <CrownOutlined /> }
  ]

  // 初始化数据
  useEffect(() => {
    fetchInstitutions()
    fetchPendingApplications()
  }, [])

  // 获取机构列表
  const fetchInstitutions = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/institutions')
      // setInstitutions(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 1,
          name: '中国工商银行',
          type: 'bank',
          status: 'active',
          contact: '张经理',
          phone: '13800138000',
          email: 'zhang@icbc.com',
          registeredDate: '2023-01-15',
          lastActive: '2023-12-10',
          description: '大型国有商业银行，提供全方位金融服务'
        },
        {
          id: 2,
          name: '华为技术有限公司',
          type: 'core',
          status: 'active',
          contact: '李总监',
          phone: '13900139000',
          email: 'li@huawei.com',
          registeredDate: '2023-02-20',
          lastActive: '2023-12-11',
          description: '全球领先的ICT基础设施和智能终端提供商'
        },
        {
          id: 3,
          name: '示例制造有限公司',
          type: 'enterprise',
          status: 'active',
          contact: '王总经理',
          phone: '13700137000',
          email: 'wang@example.com',
          registeredDate: '2023-03-10',
          lastActive: '2023-12-09',
          description: '专业从事精密零部件制造的企业'
        }
      ]
      setInstitutions(mockData)
    } catch (error) {
      message.error('获取机构列表失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取待审核申请
  const fetchPendingApplications = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/institutions/pending')
      // setPendingApplications(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 101,
          name: '建设银行分行',
          type: 'bank',
          contact: '赵经理',
          phone: '13600136000',
          email: 'zhao@ccb.com',
          applyDate: '2023-12-08',
          status: 'pending',
          description: '提供企业金融服务',
          businessLicense: '91110000123456789X',
          legalRepresentative: '赵某某'
        },
        {
          id: 102,
          name: '创新科技有限公司',
          type: 'enterprise',
          contact: '钱CEO',
          phone: '13500135000',
          email: 'qian@innovtech.com',
          applyDate: '2023-12-09',
          status: 'pending',
          description: '专业从事人工智能技术研发',
          businessLicense: '91110000987654321Y',
          legalRepresentative: '钱某某'
        }
      ]
      setPendingApplications(mockData)
    } catch (error) {
      message.error('获取待审核申请失败')
    } finally {
      setLoading(false)
    }
  }

  // 审核机构申请
  const handleApproveApplication = async (id, approved) => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // await axios.post(`/api/institutions/approve/${id}`, { approved })
      
      message.success(approved ? '申请已通过' : '申请已拒绝')
      fetchPendingApplications()
      fetchInstitutions()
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
      form.setFieldsValue(record)
    } else {
      form.resetFields()
    }
    setModalVisible(true)
  }

  // 保存机构信息
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)
      
      // 实际项目中这里会调用API
      if (currentRecord) {
        // await axios.put(`/api/institutions/${currentRecord.id}`, values)
      } else {
        // await axios.post('/api/institutions', values)
      }
      
      message.success(currentRecord ? '更新成功' : '添加成功')
      setModalVisible(false)
      fetchInstitutions()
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

  // 删除机构
  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个机构吗？',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.delete(`/api/institutions/${id}`)
          message.success('删除成功')
          fetchInstitutions()
        } catch (error) {
          message.error('删除失败')
        }
      }
    })
  }

  // 获取机构类型信息
  const getInstitutionTypeInfo = (type) => {
    return institutionTypes.find(item => item.id === type) || {}
  }

  // 机构列表表格列
  const institutionColumns = [
    {
      title: '机构名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const typeInfo = getInstitutionTypeInfo(type)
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
        <Badge 
          status={status === 'active' ? 'success' : 'error'} 
          text={status === 'active' ? '正常' : '停用'} 
        />
      )
    },
    {
      title: '联系人',
      dataIndex: 'contact',
      key: 'contact',
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '注册日期',
      dataIndex: 'registeredDate',
      key: 'registeredDate',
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
  const applicationColumns = [
    {
      title: '机构名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const typeInfo = getInstitutionTypeInfo(type)
        return (
          <Space>
            {typeInfo.icon}
            <span>{typeInfo.name}</span>
          </Space>
        )
      }
    },
    {
      title: '联系人',
      dataIndex: 'contact',
      key: 'contact',
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '申请日期',
      dataIndex: 'applyDate',
      key: 'applyDate',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            size="small" 
            icon={<CheckOutlined />}
            onClick={() => handleApproveApplication(record.id, true)}
            loading={loading}
          >
            通过
          </Button>
          <Button 
            danger 
            size="small" 
            icon={<CloseOutlined />}
            onClick={() => handleApproveApplication(record.id, false)}
            loading={loading}
          >
            拒绝
          </Button>
        </Space>
      )
    }
  ]

  return (
    <div className="institution-management">
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="机构列表" key="1">
          <Card 
            title="机构管理" 
            extra={
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => openModal()}
              >
                添加机构
              </Button>
            }
          >
            <Table
              columns={institutionColumns}
              dataSource={institutions}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
        
        <TabPane tab={`待审核申请 ${pendingApplications.length > 0 ? `(${pendingApplications.length})` : ''}`} key="2">
          <Card title="机构入驻申请审核">
            <Table
              columns={applicationColumns}
              dataSource={pendingApplications}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* 新增/编辑对话框 */}
      <Modal
        title={currentRecord ? '编辑机构' : '添加机构'}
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
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="机构名称"
                rules={[{ required: true, message: '请输入机构名称' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="机构类型"
                rules={[{ required: true, message: '请选择机构类型' }]}
              >
                <Select placeholder="请选择机构类型">
                  {institutionTypes.map(type => (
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
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="contact"
                label="联系人"
                rules={[{ required: true, message: '请输入联系人' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="联系电话"
                rules={[{ required: true, message: '请输入联系电话' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="email"
            label="邮箱"
            rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="机构描述"
          >
            <TextArea rows={3} />
          </Form.Item>
          
          {currentRecord && (
            <Form.Item
              name="status"
              label="状态"
              valuePropName="checked"
            >
              <Switch checkedChildren="正常" unCheckedChildren="停用" />
            </Form.Item>
          )}
        </Form>
      </Modal>

      {/* 详情对话框 */}
      <Modal
        title="机构详情"
        visible={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>
        ]}
        width={700}
      >
        {currentDetail && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="机构名称" span={2}>
              {currentDetail.name}
            </Descriptions.Item>
            <Descriptions.Item label="机构类型">
              <Space>
                {getInstitutionTypeInfo(currentDetail.type).icon}
                {getInstitutionTypeInfo(currentDetail.type).name}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Badge 
                status={currentDetail.status === 'active' ? 'success' : 'error'} 
                text={currentDetail.status === 'active' ? '正常' : '停用'} 
              />
            </Descriptions.Item>
            <Descriptions.Item label="联系人">
              {currentDetail.contact}
            </Descriptions.Item>
            <Descriptions.Item label="联系电话">
              {currentDetail.phone}
            </Descriptions.Item>
            <Descriptions.Item label="邮箱" span={2}>
              {currentDetail.email}
            </Descriptions.Item>
            <Descriptions.Item label="注册日期">
              {currentDetail.registeredDate}
            </Descriptions.Item>
            <Descriptions.Item label="最后活动">
              {currentDetail.lastActive}
            </Descriptions.Item>
            <Descriptions.Item label="机构描述" span={2}>
              {currentDetail.description}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}

export default InstitutionManagement