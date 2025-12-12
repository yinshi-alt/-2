import React, { useState } from 'react'
import { Card, Table, Button, Modal, Form, Input, message, Tag } from 'antd'
import { CheckOutlined, EyeOutlined } from '@ant-design/icons'

const LendingOperation = () => {
  const [visible, setVisible] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  // 模拟待放款申请数据
  const mockLendingData = [
    {
      id: 'FIN-2024001',
      enterpriseName: '示例企业有限公司',
      amount: '2,000,000元',
      interestRate: '4.5%',
      repaymentPeriod: '6个月',
      status: '已通过',
      account: '6222021234567890123'
    },
    {
      id: 'FIN-2024002',
      enterpriseName: '示例企业有限公司',
      amount: '1,500,000元',
      interestRate: '4.2%',
      repaymentPeriod: '3个月',
      status: '已通过',
      account: '6222021234567890123'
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
      title: '利率',
      dataIndex: 'interestRate',
      key: 'interestRate'
    },
    {
      title: '还款期限',
      dataIndex: 'repaymentPeriod',
      key: 'repaymentPeriod'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => <Tag color="green">{status}</Tag>
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          icon={<CheckOutlined />}
          onClick={() => {
            setSelectedApplication(record)
            form.setFieldsValue({
              account: record.account,
              amount: record.amount.replace('元', ''),
              interestRate: record.interestRate
            })
            setVisible(true)
          }}
        >
          放款
        </Button>
      )
    }
  ]

  const handleLending = async (values) => {
    setLoading(true)
    try {
      // 模拟放款操作
      await new Promise(resolve => setTimeout(resolve, 1500))
      message.success('放款成功！')
      setVisible(false)
    } catch (error) {
      message.error('放款失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="lending-operation">
      <Card title="待放款融资申请" className="main-card">
        <Table
          columns={columns}
          dataSource={mockLendingData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          bordered
        />
      </Card>

      <Modal
        title={`放款操作 - ${selectedApplication?.id}`}
        visible={visible}
        onCancel={() => setVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleLending}
        >
          <Form.Item
            name="enterpriseName"
            label="企业名称"
          >
            <Input value={selectedApplication?.enterpriseName} disabled />
          </Form.Item>

          <Form.Item
            name="account"
            label="收款账号"
            rules={[{ required: true, message: '请输入收款账号' }]}
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="amount"
            label="放款金额（元）"
            rules={[{ required: true, message: '请输入放款金额' }]}
          >
            <Input type="number" disabled />
          </Form.Item>

          <Form.Item
            name="interestRate"
            label="利率"
            rules={[{ required: true, message: '请输入利率' }]}
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={3} placeholder="请输入备注信息" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large">
              确认放款
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default LendingOperation