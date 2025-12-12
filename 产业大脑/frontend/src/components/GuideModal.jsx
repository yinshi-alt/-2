import React, { useState, useEffect } from 'react'
import { Modal, Button, Avatar, Steps, Space } from 'antd'
import { UserOutlined, CheckCircleOutlined } from '@ant-design/icons'

const { Step } = Steps

/**
 * 操作引导弹窗组件
 * @param {Object} props
 * @param {boolean} props.visible - 是否可见
 * @param {function} props.onClose - 关闭回调
 * @param {string} props.title - 引导标题
 * @param {Array} props.steps - 引导步骤数组
 * @param {string} props.storageKey - 本地存储键名，用于记录用户是否已查看过引导
 */
const GuideModal = ({ visible, onClose, title, steps, storageKey }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [hasSeenGuide, setHasSeenGuide] = useState(false)

  // 检查用户是否已查看过引导
  useEffect(() => {
    if (storageKey) {
      const seen = localStorage.getItem(storageKey)
      if (seen) {
        setHasSeenGuide(true)
      }
    }
  }, [storageKey])

  // 关闭引导弹窗
  const handleClose = () => {
    // 记录用户已查看过引导
    if (storageKey) {
      localStorage.setItem(storageKey, 'true')
    }
    onClose()
  }

  // 下一步
  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleClose()
    }
  }

  // 上一步
  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  // 如果弹窗不可见，则不渲染
  if (!visible) {
    return null
  }

  return (
    <Modal
      title={title}
      visible={visible}
      onCancel={handleClose}
      footer={null}
      className="guide-modal"
      width={500}
    >
      <Steps current={currentStep} style={{ marginBottom: 24 }}>
        {steps.map((step, index) => (
          <Step key={index} title={step.title} />
        ))}
      </Steps>

      <div className="guide-content">
        <div className="guide-step">
          <Avatar size={48} icon={<UserOutlined />} style={{ marginBottom: 16 }} />
          <h4 style={{ marginBottom: 16 }}>{steps[currentStep].title}</h4>
          <p style={{ marginBottom: 24, color: '#666' }}>{steps[currentStep].description}</p>
          {steps[currentStep].image && (
            <div className="guide-image" style={{ marginBottom: 24 }}>
              {steps[currentStep].image}
            </div>
          )}
        </div>
      </div>

      <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
        {currentStep > 0 && (
          <Button onClick={handlePrev}>
            上一步
          </Button>
        )}
        <Button type="primary" onClick={handleNext}>
          {currentStep < steps.length - 1 ? '下一步' : '完成'}
        </Button>
      </Space>
    </Modal>
  )
}

export default GuideModal