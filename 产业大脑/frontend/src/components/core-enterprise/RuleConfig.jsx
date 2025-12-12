import React, { useState } from 'react'
import { Card, Button, Form, Input, Select, Switch, message } from 'antd'
import { SaveOutlined, PlusOutlined } from '@ant-design/icons'

const { Option } = Select

const RuleConfig = ({ onConfigComplete }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      // 模拟保存规则
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('规则配置保存成功！')
      // 配置完成后调用回调函数
      if (onConfigComplete) {
        onConfigComplete()
      }
    } catch (error) {
      message.error('规则配置保存失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rule-config">
      <Card title="确权规则配置" className="main-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="rule-form"
        >
          <Form.Item
            name="ruleName"
            label="规则名称"
            rules={[{ required: true, message: '请输入规则名称' }]}
          >
            <Input placeholder="请输入规则名称" />
          </Form.Item>

          <Form.Item
            name="ruleType"
            label="规则类型"
            rules={[{ required: true, message: '请选择规则类型' }]}
          >
            <Select placeholder="请选择规则类型">
              <Option value="transaction">交易确权</Option>
              <Option value="invoice">发票确权</Option>
              <Option value="contract">合同确权</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="minAmount"
            label="最低金额（元）"
            rules={[{ required: true, message: '请输入最低金额' }]}
          >
            <Input type="number" placeholder="请输入最低金额" />
          </Form.Item>

          <Form.Item
            name="maxAmount"
            label="最高金额（元）"
            rules={[{ required: true, message: '请输入最高金额' }]}
          >
            <Input type="number" placeholder="请输入最高金额" />
          </Form.Item>

          <Form.Item
            name="validityPeriod"
            label="有效期（天）"
            rules={[{ required: true, message: '请输入有效期' }]}
          >
            <Input type="number" placeholder="请输入有效期" />
          </Form.Item>

          <Form.Item
            name="autoConfirm"
            label="自动确认"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={2} placeholder="请输入备注信息" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large" icon={<SaveOutlined />}>
              保存规则配置
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RuleConfig