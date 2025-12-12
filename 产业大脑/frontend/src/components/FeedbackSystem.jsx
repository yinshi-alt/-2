import React, { useState } from 'react'
import { Button, Modal, Form, Input, Rate, Select, Upload, message } from 'antd'
import { CommentOutlined, UploadOutlined } from '@ant-design/icons'
import { FloatButton } from 'antd'

const { TextArea } = Input
const { Option } = Select

const FeedbackSystem = () => {
  const [form] = Form.useForm()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // 反馈类型选项
  const feedbackTypes = [
    { value: 'suggestion', label: '功能建议' },
    { value: 'bug', label: '操作问题' },
    { value: 'complaint', label: '投诉建议' },
    { value: 'other', label: '其他' }
  ]
  
  // 处理反馈提交
  const handleSubmit = async (values) => {
    setSubmitting(true)
    try {
      // 模拟提交反馈
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('反馈提交成功，我们将在24小时内回复您！')
      setVisible(false)
      form.resetFields()
    } catch (error) {
      message.error('反馈提交失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }
  
  // 处理文件上传
  const handleUpload = (file) => {
    // 模拟文件上传
    message.success(`${file.name} 上传成功`)
    return false // 阻止自动上传
  }
  
  const uploadProps = {
    beforeUpload: handleUpload,
    multiple: true,
    showUploadList: true,
  }
  
  return (
    <>
      {/* 悬浮反馈按钮 */}
      <FloatButton
        icon={<CommentOutlined />}
        type="primary"
        description="意见反馈"
        onClick={() => setVisible(true)}
        style={{ right: 24, bottom: 80 }}
      />
      
      {/* 反馈弹窗 */}
      <Modal
        title="意见反馈"
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="type"
            label="反馈类型"
            rules={[{ required: true, message: '请选择反馈类型' }]}
          >
            <Select placeholder="请选择反馈类型">
              {feedbackTypes.map(type => (
                <Option key={type.value} value={type.value}>
                  {type.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="title"
            label="反馈标题"
            rules={[{ required: true, message: '请输入反馈标题' }]}
          >
            <Input placeholder="请输入反馈标题" />
          </Form.Item>
          
          <Form.Item
            name="content"
            label="反馈内容"
            rules={[{ required: true, message: '请输入反馈内容' }]}
          >
            <TextArea rows={6} placeholder="请详细描述您的问题或建议" />
          </Form.Item>
          
          <Form.Item
            name="rating"
            label="满意度评分"
            rules={[{ required: true, message: '请选择满意度评分' }]}
          >
            <Rate allowHalf />
          </Form.Item>
          
          <Form.Item
            name="contact"
            label="联系方式（选填）"
          >
            <Input placeholder="请输入邮箱或电话，方便我们联系您" />
          </Form.Item>
          
          <Form.Item
            name="attachments"
            label="附件（选填）"
          >
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>上传截图或相关文件</Button>
            </Upload>
            <p className="ant-form-text" style={{ marginTop: 8, color: '#666' }}>
              支持上传图片、文档等格式，单文件不超过5MB
            </p>
          </Form.Item>
          
          <Form.Item style={{ textAlign: 'right' }}>
            <Button onClick={() => setVisible(false)} style={{ marginRight: 8 }}>
              取消
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              提交反馈
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default FeedbackSystem