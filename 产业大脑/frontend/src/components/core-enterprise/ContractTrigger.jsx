import React, { useState, useEffect } from 'react'
import { Card, Button, Form, Input, Select, Modal, message } from 'antd'
import { RocketOutlined, CheckCircleOutlined } from '@ant-design/icons'
import GuideModal from '../GuideModal'

const { Option } = Select

const ContractTrigger = ({ onTriggerComplete }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)
  const [guideVisible, setGuideVisible] = useState(false)

  // 智能合约触发引导步骤
  const guideSteps = [
    {
      title: '选择合约类型',
      description: '根据需要选择要触发的智能合约类型'
    },
    {
      title: '填写参数',
      description: '输入企业ID、确权金额等必要参数'
    },
    {
      title: '触发合约',
      description: '点击触发按钮后，智能合约将自动执行确权操作'
    }
  ]

  // 组件加载时显示引导弹窗
  useEffect(() => {
    // 检查用户是否已查看过引导
    const seen = localStorage.getItem('core-enterprise-contract-guide')
    if (!seen) {
      setGuideVisible(true)
    }
  }, [])

  // 模拟合约列表
  const contractList = [
    { id: 'contract-001', name: '应收账款确权合约' },
    { id: 'contract-002', name: '应付账款确认合约' },
    { id: 'contract-003', name: '融资申请审核合约' }
  ]

  const handleTrigger = async (values) => {
    setLoading(true)
    try {
      // 模拟触发合约
      await new Promise(resolve => setTimeout(resolve, 1500))
      message.success('智能合约触发成功！')
      setVisible(true)
      // 触发完成后调用回调函数
      if (onTriggerComplete) {
        onTriggerComplete()
      }
    } catch (error) {
      message.error('智能合约触发失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="contract-trigger">
      <Card title="智能合约触发" className="main-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleTrigger}
          className="contract-form"
        >
          <Form.Item
            name="contractId"
            label="选择合约"
            rules={[{ required: true, message: '请选择合约' }]}
          >
            <Select placeholder="请选择要触发的智能合约">
              {contractList.map(contract => (
                <Option key={contract.id} value={contract.id}>
                  {contract.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="enterpriseId"
            label="关联企业ID"
            rules={[{ required: true, message: '请输入企业ID' }]}
          >
            <Input placeholder="请输入企业ID" />
          </Form.Item>

          <Form.Item
            name="amount"
            label="确权金额（元）"
            rules={[{ required: true, message: '请输入确权金额' }]}
          >
            <Input type="number" placeholder="请输入确权金额" />
          </Form.Item>

          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={2} placeholder="请输入备注信息" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large" icon={<RocketOutlined />} block>
              触发智能合约
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Modal
        title="合约触发成功"
        visible={visible}
        onCancel={() => setVisible(false)}
        footer={[
          <Button key="ok" type="primary" onClick={() => setVisible(false)}>
            确定
          </Button>
        ]}
      >
        <div className="success-content">
          <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
          <h3>智能合约已成功触发！</h3>
          <p>合约ID：{form.getFieldValue('contractId')}</p>
          <p>交易哈希：0x{Math.random().toString(16).substr(2, 32)}</p>
          <p>触发时间：{new Date().toLocaleString()}</p>
        </div>
      </Modal>
      {/* 操作引导弹窗 */}
      <GuideModal
        visible={guideVisible}
        onClose={() => setGuideVisible(false)}
        title="智能合约触发操作引导"
        steps={guideSteps}
        storageKey="core-enterprise-contract-guide"
      />
    </div>
  )
}

export default ContractTrigger