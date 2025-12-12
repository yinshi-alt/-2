import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Select, 
  Input, 
  message, 
  Space, 
  Tag, 
  Row, 
  Col,
  Tabs,
  Descriptions,
  Alert,
  Progress,
  Timeline,
  Steps,
  Badge
} from 'antd'
import { 
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  SyncOutlined,
  WarningOutlined,
  FileTextOutlined,
  SearchOutlined
} from '@ant-design/icons'
import moment from 'moment'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs
const { Step } = Steps
const { Item } = Timeline

const ExceptionDataManagement = () => {
  // 状态管理
  const [exceptionData, setExceptionData] = useState([])
  const [processingData, setProcessingData] = useState([])
  const [resolvedData, setResolvedData] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [processModalVisible, setProcessModalVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState(null)
  const [currentDetail, setCurrentDetail] = useState(null)
  const [activeTab, setActiveTab] = useState('1')
  const [form] = Form.useForm()
  const [processForm] = Form.useForm()

  // 异常数据类型
  const exceptionTypes = [
    { id: 'data_inconsistency', name: '数据不一致', color: 'red' },
    { id: 'missing_data', name: '数据缺失', color: 'orange' },
    { id: 'invalid_format', name: '格式错误', color: 'blue' },
    { id: 'validation_failed', name: '验证失败', color: 'purple' },
    { id: 'duplicate_data', name: '重复数据', color: 'green' }
  ]

  // 严重程度
  const severityLevels = [
    { id: 'critical', name: '严重', color: 'red' },
    { id: 'high', name: '高', color: 'orange' },
    { id: 'medium', name: '中', color: 'blue' },
    { id: 'low', name: '低', color: 'green' }
  ]

  // 处理状态
  const processStatuses = [
    { id: 'pending', name: '待处理', icon: <ClockCircleOutlined />, color: 'orange' },
    { id: 'processing', name: '处理中', icon: <SyncOutlined />, color: 'blue' },
    { id: 'resolved', name: '已解决', icon: <CheckCircleOutlined />, color: 'green' },
    { id: 'rejected', name: '已拒绝', icon: <ExclamationCircleOutlined />, color: 'red' }
  ]

  // 初始化数据
  useEffect(() => {
    fetchExceptionData()
    fetchProcessingData()
    fetchResolvedData()
  }, [])

  // 获取待处理异常数据
  const fetchExceptionData = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/exception-data')
      // setExceptionData(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 1,
          title: '企业财务数据不一致',
          type: 'data_inconsistency',
          severity: 'high',
          source: '财务报表上传',
          affectedRecords: 25,
          detectedTime: '2023-12-10 14:30:00',
          status: 'pending',
          description: '系统检测到企业A的财务报表与税务申报数据存在差异，需要人工核对',
          assignee: '',
          estimatedResolution: '2023-12-15',
          dataHash: '0x1234567890abcdef',
          relatedContract: 'CONTRACT-001'
        },
        {
          id: 2,
          title: '发票数据缺失',
          type: 'missing_data',
          severity: 'medium',
          source: '发票数据导入',
          affectedRecords: 12,
          detectedTime: '2023-12-11 09:15:00',
          status: 'pending',
          description: '批量导入发票数据时发现12张发票的关键信息缺失',
          assignee: '',
          estimatedResolution: '2023-12-13',
          dataHash: '0xabcdef1234567890',
          relatedContract: 'CONTRACT-002'
        }
      ]
      setExceptionData(mockData)
    } catch (error) {
      message.error('获取异常数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取处理中异常数据
  const fetchProcessingData = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/exception-data/processing')
      // setProcessingData(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 3,
          title: '交易数据格式错误',
          type: 'invalid_format',
          severity: 'medium',
          source: '交易数据同步',
          affectedRecords: 8,
          detectedTime: '2023-12-09 16:45:00',
          status: 'processing',
          description: '从第三方系统同步的交易数据格式不符合平台要求',
          assignee: '张技术员',
          startTime: '2023-12-10 09:00:00',
          progress: 65,
          estimatedResolution: '2023-12-12',
          dataHash: '0x9876543210fedcba',
          relatedContract: 'CONTRACT-003'
        }
      ]
      setProcessingData(mockData)
    } catch (error) {
      message.error('获取处理中数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取已解决异常数据
  const fetchResolvedData = async () => {
    setLoading(true)
    try {
      // 实际项目中这里会调用API
      // const response = await axios.get('/api/exception-data/resolved')
      // setResolvedData(response.data)
      
      // 模拟数据
      const mockData = [
        {
          id: 4,
          title: '重复供应商数据',
          type: 'duplicate_data',
          severity: 'low',
          source: '供应商数据导入',
          affectedRecords: 5,
          detectedTime: '2023-12-05 11:20:00',
          status: 'resolved',
          description: '导入供应商数据时发现5条重复记录',
          assignee: '李数据管理员',
          startTime: '2023-12-05 14:00:00',
          resolutionTime: '2023-12-06 10:30:00',
          solution: '合并重复记录，保留最新数据',
          impact: '系统正常，无业务影响',
          dataHash: '0x5555666677778888',
          relatedContract: 'CONTRACT-004'
        }
      ]
      setResolvedData(mockData)
    } catch (error) {
      message.error('获取已解决数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 开始处理异常数据
  const handleStartProcess = (record) => {
    setCurrentRecord(record)
    processForm.setFieldsValue({
      assignee: '',
      estimatedResolution: '',
      notes: '',
      action: 'start'
    })
    setProcessModalVisible(true)
  }

  // 继续处理异常数据
  const handleContinueProcess = (record) => {
    setCurrentRecord(record)
    processForm.setFieldsValue({
      assignee: record.assignee,
      estimatedResolution: record.estimatedResolution,
      notes: record.notes || '',
      action: 'continue',
      progress: record.progress || 0
    })
    setProcessModalVisible(true)
  }

  // 提交处理操作
  const handleProcessSubmit = async () => {
    try {
      const values = await processForm.validateFields()
      setLoading(true)
      
      // 实际项目中这里会调用API
      // const endpoint = values.action === 'start' ? '/api/exception-data/start-process' : '/api/exception-data/update-process'
      // await axios.post(`${endpoint}/${currentRecord.id}`, values)
      
      message.success(values.action === 'start' ? '已开始处理' : '处理进度已更新')
      setProcessModalVisible(false)
      
      // 刷新数据
      fetchExceptionData()
      fetchProcessingData()
      fetchResolvedData()
    } catch (error) {
      message.error('操作失败')
    } finally {
      setLoading(false)
    }
  }

  // 标记为已解决
  const handleResolve = (id) => {
    Modal.confirm({
      title: '确认解决',
      content: '确定要将这个异常数据标记为已解决吗？',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.post(`/api/exception-data/resolve/${id}`, {
          //   resolutionTime: moment().format('YYYY-MM-DD HH:mm:ss')
          // })
          
          message.success('已标记为解决')
          fetchExceptionData()
          fetchProcessingData()
          fetchResolvedData()
        } catch (error) {
          message.error('操作失败')
        }
      }
    })
  }

  // 查看详情
  const viewDetail = (record) => {
    setCurrentDetail(record)
    setDetailVisible(true)
  }

  // 删除异常记录
  const handleDelete = (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个异常记录吗？',
      onOk: async () => {
        try {
          // 实际项目中这里会调用API
          // await axios.delete(`/api/exception-data/${id}`)
          message.success('删除成功')
          
          // 根据当前标签页刷新对应数据
          if (activeTab === '1') fetchExceptionData()
          else if (activeTab === '2') fetchProcessingData()
          else if (activeTab === '3') fetchResolvedData()
        } catch (error) {
          message.error('删除失败')
        }
      }
    })
  }

  // 获取异常类型信息
  const getExceptionTypeInfo = (type) => {
    return exceptionTypes.find(item => item.id === type) || {}
  }

  // 获取严重程度信息
  const getSeverityInfo = (severity) => {
    return severityLevels.find(item => item.id === severity) || {}
  }

  // 获取状态信息
  const getStatusInfo = (status) => {
    return processStatuses.find(item => item.id === status) || {}
  }

  // 生成处理时间线
  const getProcessTimeline = (record) => {
    const items = []
    
    // 检测时间
    items.push({
      dot: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      children: (
        <div>
          <div>异常检测</div>
          <div style={{ color: '#999', fontSize: 12 }}>
            {moment(record.detectedTime).format('YYYY-MM-DD HH:mm')}
          </div>
        </div>
      )
    })
    
    // 开始处理时间
    if (record.startTime) {
      items.push({
        dot: <SyncOutlined style={{ color: '#1890ff' }} />,
        children: (
          <div>
            <div>开始处理</div>
            <div style={{ color: '#999', fontSize: 12 }}>
              {moment(record.startTime).format('YYYY-MM-DD HH:mm')}
            </div>
          </div>
        )
      })
    }
    
    // 解决时间
    if (record.resolutionTime) {
      items.push({
        dot: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
        children: (
          <div>
            <div>问题解决</div>
            <div style={{ color: '#999', fontSize: 12 }}>
              {moment(record.resolutionTime).format('YYYY-MM-DD HH:mm')}
            </div>
          </div>
        )
      })
    }
    
    return items
  }

  // 通用表格列
  const getCommonColumns = (showProcessColumn = false) => {
    const columns = [
      {
        title: '异常标题',
        dataIndex: 'title',
        key: 'title',
        width: 200,
        ellipsis: true,
      },
      {
        title: '类型',
        dataIndex: 'type',
        key: 'type',
        width: 120,
        render: (type) => {
          const typeInfo = getExceptionTypeInfo(type)
          return (
            <Tag color={typeInfo.color}>
              {typeInfo.name}
            </Tag>
          )
        }
      },
      {
        title: '严重程度',
        dataIndex: 'severity',
        key: 'severity',
        width: 100,
        render: (severity) => {
          const severityInfo = getSeverityInfo(severity)
          return (
            <Tag color={severityInfo.color}>
              {severityInfo.name}
            </Tag>
          )
        }
      },
      {
        title: '影响记录数',
        dataIndex: 'affectedRecords',
        key: 'affectedRecords',
        width: 100,
      },
      {
        title: '检测时间',
        dataIndex: 'detectedTime',
        key: 'detectedTime',
        width: 160,
        render: (time) => moment(time).format('YYYY-MM-DD HH:mm')
      },
      {
        title: '负责人',
        dataIndex: 'assignee',
        key: 'assignee',
        width: 100,
      }
    ]

    if (showProcessColumn) {
      columns.push({
        title: '处理进度',
        dataIndex: 'progress',
        key: 'progress',
        width: 120,
        render: (progress) => (
          <Progress percent={progress} size="small" />
        )
      })
    }

    columns.push({
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => {
        const isProcessing = record.status === 'processing'
        const isPending = record.status === 'pending'
        const isResolved = record.status === 'resolved'
        
        return (
          <Space>
            <Button 
              size="small" 
              icon={<EyeOutlined />}
              onClick={() => viewDetail(record)}
            >
              查看
            </Button>
            
            {isPending && (
              <Button 
                size="small" 
                type="primary"
                icon={<SyncOutlined />}
                onClick={() => handleStartProcess(record)}
              >
                处理
              </Button>
            )}
            
            {isProcessing && (
              <Button 
                size="small" 
                icon={<EditOutlined />}
                onClick={() => handleContinueProcess(record)}
              >
                更新
              </Button>
            )}
            
            {isProcessing && (
              <Button 
                size="small" 
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => handleResolve(record.id)}
              >
                解决
              </Button>
            )}
            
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
    })

    return columns
  }

  return (
    <div className="exception-data-management">
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane 
          tab={
            <span>
              <ExclamationCircleOutlined />
              待处理
              {exceptionData.length > 0 && <Badge count={exceptionData.length} />}
            </span>
          } 
          key="1"
        >
          <Card title="异常数据管理">
            <Alert
              message="异常数据处理提醒"
              description="检测到新的异常数据，请及时处理以避免影响系统正常运行。"
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Table
              columns={getCommonColumns()}
              dataSource={exceptionData}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <SyncOutlined />
              处理中
              {processingData.length > 0 && <Badge count={processingData.length} />}
            </span>
          } 
          key="2"
        >
          <Card title="处理中的异常数据">
            <Table
              columns={getCommonColumns(true)}
              dataSource={processingData}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <span>
              <CheckCircleOutlined />
              已解决
            </span>
          } 
          key="3"
        >
          <Card title="已解决的异常数据">
            <Table
              columns={[
                ...getCommonColumns(),
                {
                  title: '解决时间',
                  dataIndex: 'resolutionTime',
                  key: 'resolutionTime',
                  width: 160,
                  render: (time) => moment(time).format('YYYY-MM-DD HH:mm')
                }
              ]}
              dataSource={resolvedData}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* 处理对话框 */}
      <Modal
        title={currentRecord && currentRecord.startTime ? '更新处理进度' : '开始处理异常数据'}
        visible={processModalVisible}
        onOk={handleProcessSubmit}
        onCancel={() => setProcessModalVisible(false)}
        width={600}
        confirmLoading={loading}
      >
        <Form
          form={processForm}
          layout="vertical"
        >
          <Form.Item
            name="assignee"
            label="负责人"
            rules={[{ required: true, message: '请输入负责人' }]}
          >
            <Select placeholder="请选择负责人">
              <Option value="张技术员">张技术员</Option>
              <Option value="李数据管理员">李数据管理员</Option>
              <Option value="王系统管理员">王系统管理员</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="estimatedResolution"
            label="预计解决时间"
            rules={[{ required: true, message: '请选择预计解决时间' }]}
          >
            <Input placeholder="请输入预计解决时间" />
          </Form.Item>
          
          {processForm.getFieldValue('action') === 'continue' && (
            <Form.Item
              name="progress"
              label="处理进度"
            >
              <Input type="number" placeholder="请输入处理进度(0-100)" />
            </Form.Item>
          )}
          
          <Form.Item
            name="notes"
            label="处理说明"
          >
            <TextArea rows={4} placeholder="请输入处理说明" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情对话框 */}
      <Modal
        title="异常数据详情"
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
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="异常标题" span={2}>
                {currentDetail.title}
              </Descriptions.Item>
              <Descriptions.Item label="异常类型">
                <Tag color={getExceptionTypeInfo(currentDetail.type).color}>
                  {getExceptionTypeInfo(currentDetail.type).name}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="严重程度">
                <Tag color={getSeverityInfo(currentDetail.severity).color}>
                  {getSeverityInfo(currentDetail.severity).name}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="数据来源">
                {currentDetail.source}
              </Descriptions.Item>
              <Descriptions.Item label="影响记录数">
                {currentDetail.affectedRecords}
              </Descriptions.Item>
              <Descriptions.Item label="检测时间" span={2}>
                {moment(currentDetail.detectedTime).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="负责人">
                {currentDetail.assignee || '未分配'}
              </Descriptions.Item>
              <Descriptions.Item label="预计解决时间">
                {currentDetail.estimatedResolution || '未设置'}
              </Descriptions.Item>
              <Descriptions.Item label="异常描述" span={2}>
                {currentDetail.description}
              </Descriptions.Item>
              {currentDetail.solution && (
                <Descriptions.Item label="解决方案" span={2}>
                  {currentDetail.solution}
                </Descriptions.Item>
              )}
              {currentDetail.impact && (
                <Descriptions.Item label="影响评估" span={2}>
                  {currentDetail.impact}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="数据哈希" span={2}>
                <code>{currentDetail.dataHash}</code>
              </Descriptions.Item>
              <Descriptions.Item label="关联合约">
                {currentDetail.relatedContract}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Badge 
                  status={
                    currentDetail.status === 'resolved' ? 'success' : 
                    currentDetail.status === 'processing' ? 'processing' : 'warning'
                  } 
                  text={
                    currentDetail.status === 'resolved' ? '已解决' : 
                    currentDetail.status === 'processing' ? '处理中' : '待处理'
                  } 
                />
              </Descriptions.Item>
            </Descriptions>
            
            {currentDetail.status !== 'pending' && (
              <Card title="处理时间线" style={{ marginTop: 16 }}>
                <Timeline items={getProcessTimeline(currentDetail)} />
              </Card>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ExceptionDataManagement