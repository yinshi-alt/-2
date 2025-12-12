import React, { useState } from 'react'
import { Card, Table, Button, Modal, Tabs, Descriptions, Tag, message } from 'antd'
import { CheckOutlined, CloseOutlined, EyeOutlined } from '@ant-design/icons'

const { TabPane } = Tabs

const DataVerification = ({ onVerifyComplete }) => {
  const [visible, setVisible] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState(null)

  // 模拟待审核申请数据
  const mockApplications = [
    {
      id: 'FIN-2024001',
      enterpriseName: '示例企业有限公司',
      amount: '2,000,000元',
      purpose: '原材料采购',
      applyDate: '2024-01-15',
      status: '待审核'
    },
    {
      id: 'FIN-2024004',
      enterpriseName: '创新科技有限公司',
      amount: '3,500,000元',
      purpose: '产品研发',
      applyDate: '2024-01-15',
      status: '待审核'
    }
  ]

  const columns = [
    {
      title: '申请编号',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      key: 'enterpriseName'
    },
    {
      title: '融资金额',
      dataIndex: 'amount',
      key: 'amount'
    },
    {
      title: '融资用途',
      dataIndex: 'purpose',
      key: 'purpose'
    },
    {
      title: '申请日期',
      dataIndex: 'applyDate',
      key: 'applyDate'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => <Tag color="blue">{status}</Tag>
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedApplication(record)
            setVisible(true)
          }}
        >
          查看详情
        </Button>
      )
    }
  ]

  const handleApprove = () => {
    message.success('审核通过')
    setVisible(false)
    // 审核通过后调用回调函数
    if (onVerifyComplete) {
      onVerifyComplete()
    }
  }

  const handleReject = () => {
    message.error('审核拒绝')
    setVisible(false)
    // 审核拒绝后调用回调函数
    if (onVerifyComplete) {
      onVerifyComplete()
    }
  }

  return (
    <div className="data-verification">
      <Card title="待审核融资申请" className="main-card">
        <Table
          columns={columns}
          dataSource={mockApplications}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          bordered
        />
      </Card>

      <Modal
        title={`融资申请详情 - ${selectedApplication?.id}`}
        visible={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={1000}
      >
        {selectedApplication && (
          <div className="application-detail">
            <Tabs defaultActiveKey="1">
              <TabPane tab="基本信息" key="1">
                <Descriptions column={2} bordered>
                  <Descriptions.Item label="申请编号">{selectedApplication.id}</Descriptions.Item>
                  <Descriptions.Item label="企业名称">{selectedApplication.enterpriseName}</Descriptions.Item>
                  <Descriptions.Item label="融资金额">{selectedApplication.amount}</Descriptions.Item>
                  <Descriptions.Item label="融资用途">{selectedApplication.purpose}</Descriptions.Item>
                  <Descriptions.Item label="申请日期">{selectedApplication.applyDate}</Descriptions.Item>
                  <Descriptions.Item label="联系人">张三</Descriptions.Item>
                  <Descriptions.Item label="联系电话">13800138000</Descriptions.Item>
                  <Descriptions.Item label="信用评级">A级</Descriptions.Item>
                </Descriptions>
              </TabPane>
              <TabPane tab="链上存证数据" key="2">
                <Descriptions column={2} bordered>
                  <Descriptions.Item label="交易笔数">125笔</Descriptions.Item>
                  <Descriptions.Item label="交易总额">5,230,000元</Descriptions.Item>
                  <Descriptions.Item label="合同数量">32份</Descriptions.Item>
                  <Descriptions.Item label="违约记录">0次</Descriptions.Item>
                  <Descriptions.Item label="存证时间">2024-01-10 09:30:00</Descriptions.Item>
                  <Descriptions.Item label="存证哈希">0x1234567890abcdef...</Descriptions.Item>
                </Descriptions>
              </TabPane>
              <TabPane tab="财务数据" key="3">
                <Descriptions column={2} bordered>
                  <Descriptions.Item label="营业收入">12,000,000元/年</Descriptions.Item>
                  <Descriptions.Item label="净利润">1,800,000元/年</Descriptions.Item>
                  <Descriptions.Item label="资产负债率">45%</Descriptions.Item>
                  <Descriptions.Item label="流动比率">1.8</Descriptions.Item>
                </Descriptions>
              </TabPane>
            </Tabs>

            <div className="approval-section">
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={handleApprove}
                style={{ marginRight: 16 }}
              >
                审核通过
              </Button>
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={handleReject}
              >
                审核拒绝
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default DataVerification