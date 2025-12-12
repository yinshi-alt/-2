import React, { useState, useEffect } from 'react'
import { Card, Table, Tag, Timeline, Button, Space, Progress, message, Modal } from 'antd'
import { CheckCircleOutlined, ClockCircleOutlined, SyncOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import moment from 'moment'

const ProgressQuery = () => {
  const [applications, setApplications] = useState([])
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [detailVisible, setDetailVisible] = useState(false)
  const [loading, setLoading] = useState(false)

  // 模拟申请记录数据
  useEffect(() => {
    // 实际项目中这里会调用API获取数据
    const mockData = [
      {
        id: 'F20231211001',
        amount: 500000,
        status: 'approved',
        submitTime: '2023-12-10 09:30:00',
        approveTime: '2023-12-10 14:25:00',
        bankName: '工商银行',
        purpose: '原材料采购',
        progress: 100
      },
      {
        id: 'F20231211002',
        amount: 300000,
        status: 'processing',
        submitTime: '2023-12-11 10:15:00',
        approveTime: null,
        bankName: '建设银行',
        purpose: '设备升级',
        progress: 65
      },
      {
        id: 'F20231211003',
        amount: 200000,
        status: 'pending',
        submitTime: '2023-12-11 14:00:00',
        approveTime: null,
        bankName: '招商银行',
        purpose: '运营资金',
        progress: 25
      }
    ]
    setApplications(mockData)
  }, [])

  // 表格列定义
  const columns = [
    {
      title: '申请编号',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '融资金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (text) => `¥${text.toLocaleString()}`
    },
    {
      title: '贷款银行',
      dataIndex: 'bankName',
      key: 'bankName',
    },
    {
      title: '申请用途',
      dataIndex: 'purpose',
      key: 'purpose',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusMap = {
          'pending': { color: 'blue', text: '待审核' },
          'processing': { color: 'orange', text: '处理中' },
          'approved': { color: 'green', text: '已批准' },
          'rejected': { color: 'red', text: '已拒绝' }
        }
        const statusInfo = statusMap[status] || { color: 'default', text: '未知' }
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
      }
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress) => <Progress percent={progress} size="small" />
    },
    {
      title: '申请时间',
      dataIndex: 'submitTime',
      key: 'submitTime',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button size="small" onClick={() => showDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ]

  // 显示详情
  const showDetail = (record) => {
    setSelectedRecord(record)
    setDetailVisible(true)
  }

  // 关闭详情
  const handleCancel = () => {
    setDetailVisible(false)
  }

  // 获取状态时间线
  const getStatusTimeline = (record) => {
    const steps = []
    
    // 提交申请
    steps.push({
      dot: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      content: (
        <div>
          <div>提交申请</div>
          <div style={{ color: '#999', fontSize: 12 }}>
            {moment(record.submitTime).format('YYYY-MM-DD HH:mm')}
          </div>
        </div>
      )
    })

    // 链上存证
    steps.push({
      dot: record.progress >= 25 ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <ClockCircleOutlined />,
      content: (
        <div>
          <div>链上存证</div>
          <div style={{ color: '#999', fontSize: 12 }}>
            {record.progress >= 25 ? '已完成' : '处理中'}
          </div>
        </div>
      )
    })

    // 银行审核
    steps.push({
      dot: record.progress >= 65 ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <ClockCircleOutlined />,
      content: (
        <div>
          <div>银行审核</div>
          <div style={{ color: '#999', fontSize: 12 }}>
            {record.progress >= 65 ? '已完成' : '处理中'}
          </div>
        </div>
      )
    })

    // 放款
    if (record.status === 'approved') {
      steps.push({
        dot: record.progress >= 100 ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <ClockCircleOutlined />,
        content: (
          <div>
            <div>资金放款</div>
            <div style={{ color: '#999', fontSize: 12 }}>
              {moment(record.approveTime).format('YYYY-MM-DD HH:mm')}
            </div>
          </div>
        )
      })
    }

    return steps
  }

  return (
    <div className="progress-query">
      <Card title="融资进度查询" className="progress-query-card">
        <p style={{ marginBottom: 16 }}>
          在此查看您的融资申请进度和状态更新，所有数据已上链存证，确保信息真实可靠
        </p>
        
        <Table
          columns={columns}
          dataSource={applications}
          rowKey="id"
          pagination={false}
          loading={loading}
        />

        <Modal
          title="申请详情"
          visible={detailVisible}
          onCancel={handleCancel}
          footer={[
            <Button key="close" onClick={handleCancel}>
              关闭
            </Button>
          ]}
          width={720}
        >
          {selectedRecord && (
            <div>
              <Card title="基本信息" size="small" style={{ marginBottom: 16 }}>
                <div className="detail-row">
                  <span>申请编号:</span>
                  <span>{selectedRecord.id}</span>
                </div>
                <div className="detail-row">
                  <span>申请金额:</span>
                  <span>¥{selectedRecord.amount.toLocaleString()}</span>
                </div>
                <div className="detail-row">
                  <span>贷款银行:</span>
                  <span>{selectedRecord.bankName}</span>
                </div>
                <div className="detail-row">
                  <span>申请用途:</span>
                  <span>{selectedRecord.purpose}</span>
                </div>
                <div className="detail-row">
                  <span>当前状态:</span>
                  <Tag color={
                    selectedRecord.status === 'approved' ? 'green' :
                    selectedRecord.status === 'processing' ? 'orange' :
                    selectedRecord.status === 'pending' ? 'blue' : 'red'
                  }>
                    {
                      selectedRecord.status === 'approved' ? '已批准' :
                      selectedRecord.status === 'processing' ? '处理中' :
                      selectedRecord.status === 'pending' ? '待审核' : '已拒绝'
                    }
                  </Tag>
                </div>
                <div className="detail-row">
                  <span>整体进度:</span>
                  <Progress percent={selectedRecord.progress} style={{ width: 200 }} />
                </div>
              </Card>

              <Card title="处理进度" size="small">
                <Timeline items={getStatusTimeline(selectedRecord)} />
              </Card>

              {selectedRecord.status === 'approved' && (
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                  <Button type="primary" size="large">
                    查看放款详情
                  </Button>
                </div>
              )}
            </div>
          )}
        </Modal>
      </Card>

      <style jsx>{`
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .detail-row span:first-child {
          font-weight: 500;
          color: #666;
        }
      `}</style>
    </div>
  )
}

export default ProgressQuery