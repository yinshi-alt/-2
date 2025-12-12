import React from 'react'
import { Card, Table, Tag, Progress, Row, Col, Statistic, Button } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'

const RiskLevelView = ({ onEvaluateComplete }) => {
  // 模拟风险评估数据
  const mockRiskData = [
    {
      id: 'FIN-2024001',
      enterpriseName: '示例企业有限公司',
      amount: '2,000,000元',
      riskLevel: '低风险',
      riskScore: 85,
      repaymentAbility: '强',
      industryRisk: '低',
      status: '审核中'
    },
    {
      id: 'FIN-2024004',
      enterpriseName: '创新科技有限公司',
      amount: '3,500,000元',
      riskLevel: '中风险',
      riskScore: 72,
      repaymentAbility: '中',
      industryRisk: '中',
      status: '待审核'
    }
  ]

  // 处理评估完成
  const handleEvaluateComplete = (record) => {
    if (onEvaluateComplete) {
      onEvaluateComplete()
    }
    console.log('完成风险评估:', record)
  }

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
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      render: level => {
        let color = ''
        switch (level) {
          case '低风险':
            color = 'green'
            break
          case '中风险':
            color = 'orange'
            break
          case '高风险':
            color = 'red'
            break
          default:
            color = 'default'
        }
        return <Tag color={color}>{level}</Tag>
      }
    },
    {
      title: '风险评分',
      dataIndex: 'riskScore',
      key: 'riskScore',
      render: score => (
        <div>
          <Progress percent={score} strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068',
          }} />
          <span style={{ marginLeft: 8 }}>{score}/100</span>
        </div>
      )
    },
    {
      title: '还款能力',
      dataIndex: 'repaymentAbility',
      key: 'repaymentAbility',
      render: ability => {
        let color = ''
        switch (ability) {
          case '强':
            color = 'green'
            break
          case '中':
            color = 'orange'
            break
          case '弱':
            color = 'red'
            break
          default:
            color = 'default'
        }
        return <Tag color={color}>{ability}</Tag>
      }
    },
    {
      title: '行业风险',
      dataIndex: 'industryRisk',
      key: 'industryRisk',
      render: risk => {
        let color = ''
        switch (risk) {
          case '低':
            color = 'green'
            break
          case '中':
            color = 'orange'
            break
          case '高':
            color = 'red'
            break
          default:
            color = 'default'
        }
        return <Tag color={color}>{risk}</Tag>
      }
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
        <Button type="primary" size="small" onClick={() => handleEvaluateComplete(record)}>
          完成评估
        </Button>
      )
    }
  ]

  return (
    <div className="risk-level-view">
      <Card title="风险等级查看" className="main-card">
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="平均风险评分"
                value={78.5}
                suffix="/100"
                valueStyle={{ color: '#3f8600' }}
                prefix={<ArrowUpOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="低风险占比"
                value={65}
                suffix="%"
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="中风险占比"
                value={25}
                suffix="%"
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="今日待审核"
                value={12}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={mockRiskData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          bordered
        />
      </Card>
    </div>
  )
}

export default RiskLevelView