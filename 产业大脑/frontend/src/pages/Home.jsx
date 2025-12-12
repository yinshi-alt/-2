import React from 'react'
import { Card, Row, Col, Button, Typography, Statistic, Divider } from 'antd'
import { ArrowRightOutlined, CheckCircleOutlined, BarChartOutlined, LockOutlined, RocketOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'

const { Title, Paragraph, Text } = Typography

const Home = () => {
  // 核心数据
  const coreData = [
    { title: '24小时融资', value: '最快', suffix: '到账' },
    { title: '效率提升', value: 90, suffix: '%', color: '#3f8600' },
    { title: '风险降低', value: 75, suffix: '%', color: '#1890ff' },
    { title: '企业覆盖', value: 500, suffix: '+' }
  ]

  // 功能优势
  const advantages = [
    {
      icon: <BarChartOutlined />,
      title: '数据驱动',
      description: '基于区块链技术，实现数据透明、不可篡改，确保融资信息真实可靠'
    },
    {
      icon: <LockOutlined />,
      title: '安全保障',
      description: '多重加密技术保障数据安全，智能合约自动执行，降低操作风险'
    },
    {
      icon: <RocketOutlined />,
      title: '快速高效',
      description: '简化融资流程，从申请到放款最快24小时完成，提升90%工作效率'
    }
  ]

  // 应用案例
  const cases = [
    {
      id: 1,
      title: '中小企业融资案例',
      description: '某制造企业通过平台申请融资，从提交资料到资金到账仅用18小时，解决了企业资金周转难题',
      result: '融资150万元，周期6个月'
    },
    {
      id: 2,
      title: '核心企业确权案例',
      description: '某大型汽车制造企业通过平台为上游供应商确权，实现了供应链金融的快速流转',
      result: '确权金额5000万元，惠及20家供应商'
    },
    {
      id: 3,
      title: '银行风控案例',
      description: '某银行通过平台嵌入的风险评估模型，大幅提升了审核效率和风险控制能力',
      result: '审核效率提升80%，不良率降低40%'
    }
  ]

  return (
    <div className="home-page">
      {/* 首页横幅 */}
      <div className="hero-section">
        <div className="hero-content">
          <Title level={1} style={{ color: '#fff', marginBottom: 24 }}>
            区块链产业大脑平台
          </Title>
          <Paragraph style={{ color: '#fff', fontSize: 18, marginBottom: 48 }}>
            基于区块链技术的供应链金融服务平台，实现24小时快速融资，提升90%工作效率
          </Paragraph>
          <div className="hero-buttons">
            <Link to="/workbench">
              <Button type="primary" size="large" icon={<ArrowRightOutlined />}>
                进入工作台
              </Button>
            </Link>
            <Link to="/workbench?role=enterprise">
              <Button style={{ marginLeft: 16, color: '#fff', borderColor: '#fff' }} size="large">
                企业端入口
              </Button>
            </Link>
            <Link to="/workbench?role=bank">
              <Button style={{ marginLeft: 16, color: '#fff', borderColor: '#fff' }} size="large">
                银行端入口
              </Button>
            </Link>
            <Link to="/workbench?role=core-enterprise">
              <Button style={{ marginLeft: 16, color: '#fff', borderColor: '#fff' }} size="large">
                核心企业端入口
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 核心数据展示 */}
      <div className="data-section">
        <div className="container">
          <Row gutter={[16, 16]}>
            {coreData.map((item, index) => (
              <Col xs={24} sm={12} md={6} key={index}>
                <Card className="data-card">
                  <Statistic
                    title={item.title}
                    value={item.value}
                    suffix={item.suffix}
                    valueStyle={{ color: item.color || '#1890ff', fontSize: 32 }}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      {/* 项目介绍 */}
      <div className="intro-section">
        <div className="container">
          <Title level={2} style={{ textAlign: 'center', marginBottom: 48 }}>
            项目介绍
          </Title>
          <Row gutter={[32, 32]} align="middle">
            <Col xs={24} md={12}>
              <div className="intro-content">
                <Title level={3} style={{ marginBottom: 24 }}>
                  区块链驱动的供应链金融创新
                </Title>
                <Paragraph style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 24 }}>
                  区块链产业大脑平台是基于区块链技术的供应链金融服务平台，致力于解决中小企业融资难、融资贵的问题。通过整合核心企业、银行、中小企业等多方资源，实现供应链金融的数字化、智能化和高效化。
                </Paragraph>
                <Paragraph style={{ fontSize: 16, lineHeight: 1.8 }}>
                  平台采用联盟链架构，确保数据安全可信；通过智能合约自动执行融资流程，大幅提升效率；嵌入风险评估模型，降低金融机构风险。
                </Paragraph>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <div className="intro-image">
                <Card className="feature-card">
                  <div className="feature-item">
                    <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginRight: 12 }} />
                    <Text strong>数据透明不可篡改</Text>
                  </div>
                  <div className="feature-item">
                    <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginRight: 12 }} />
                    <Text strong>智能合约自动执行</Text>
                  </div>
                  <div className="feature-item">
                    <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginRight: 12 }} />
                    <Text strong>24小时快速融资</Text>
                  </div>
                  <div className="feature-item">
                    <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginRight: 12 }} />
                    <Text strong>多维度风险评估</Text>
                  </div>
                </Card>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* 功能优势 */}
      <div className="advantage-section">
        <div className="container">
          <Title level={2} style={{ textAlign: 'center', marginBottom: 48 }}>
            功能优势
          </Title>
          <Row gutter={[16, 16]}>
            {advantages.map((advantage, index) => (
              <Col xs={24} sm={12} md={8} key={index}>
                <Card className="advantage-card">
                  <div className="advantage-icon">
                    {advantage.icon}
                  </div>
                  <Title level={4} style={{ margin: '16px 0' }}>
                    {advantage.title}
                  </Title>
                  <Paragraph>
                    {advantage.description}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      {/* 应用案例 */}
      <div className="case-section">
        <div className="container">
          <Title level={2} style={{ textAlign: 'center', marginBottom: 48 }}>
            应用案例
          </Title>
          <Row gutter={[16, 16]}>
            {cases.map(caseItem => (
              <Col xs={24} md={8} key={caseItem.id}>
                <Card className="case-card" hoverable>
                  <Title level={4} style={{ marginBottom: 16 }}>
                    {caseItem.title}
                  </Title>
                  <Paragraph style={{ marginBottom: 16 }}>
                    {caseItem.description}
                  </Paragraph>
                  <Divider />
                  <div className="case-result">
                    <Text strong>成果：</Text>
                    <Text>{caseItem.result}</Text>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      {/* 行动号召 */}
      <div className="cta-section">
        <div className="container">
          <Card className="cta-card">
            <Row gutter={[32, 32]} align="middle">
              <Col xs={24} md={16}>
                <Title level={3} style={{ marginBottom: 16 }}>
                  立即加入区块链产业大脑平台
                </Title>
                <Paragraph>
                  享受高效、安全、便捷的供应链金融服务，助力企业快速发展
                </Paragraph>
              </Col>
              <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                <Link to="/enterprise">
                  <Button type="primary" size="large" icon={<ArrowRightOutlined />}>
                    立即注册
                  </Button>
                </Link>
              </Col>
            </Row>
          </Card>
        </div>
      </div>

      {/* 页脚 */}
      <footer className="footer">
        <div className="container">
          <Row gutter={[32, 32]}>
            <Col xs={24} sm={12} md={8}>
              <Title level={4} style={{ color: '#fff' }}>
                区块链产业大脑
              </Title>
              <Paragraph style={{ color: '#ccc' }}>
                基于区块链技术的供应链金融服务平台
              </Paragraph>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Title level={5} style={{ color: '#fff' }}>
                快速链接
              </Title>
              <div className="footer-links">
                <Link to="/enterprise" className="footer-link">企业端入口</Link>
                <Link to="/bank" className="footer-link">银行端入口</Link>
                <Link to="/core-enterprise" className="footer-link">核心企业端入口</Link>
              </div>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Title level={5} style={{ color: '#fff' }}>
                联系我们
              </Title>
              <Paragraph style={{ color: '#ccc' }}>
                电话：400-123-4567<br />
                邮箱：contact@industry-brain.com
              </Paragraph>
            </Col>
          </Row>
          <Divider style={{ backgroundColor: '#333' }} />
          <Text style={{ color: '#ccc', display: 'block', textAlign: 'center' }}>
            © 2024 区块链产业大脑平台. 保留所有权利.
          </Text>
        </div>
      </footer>
    </div>
  )
}

export default Home