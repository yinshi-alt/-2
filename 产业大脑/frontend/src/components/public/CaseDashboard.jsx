import React, { useEffect, useRef } from 'react'
import { Card, Row, Col, Statistic } from 'antd'
import { BarChartOutlined, PieChartOutlined, LineChartOutlined, TrophyOutlined, UsersOutlined, DollarCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'
import * as echarts from 'echarts'

const CaseDashboard = () => {
  // 图表容器引用
  const barChartRef = useRef(null)
  const pieChartRef = useRef(null)
  const lineChartRef = useRef(null)
  
  // 图表实例
  let barChart = null
  let pieChart = null
  let lineChart = null
  
  // 初始化图表
  useEffect(() => {
    // 柱状图：融资案例分布
    initBarChart()
    
    // 饼图：行业分布
    initPieChart()
    
    // 折线图：平台增长趋势
    initLineChart()
    
    // 窗口大小变化时重新绘制图表
    const handleResize = () => {
      barChart?.resize()
      pieChart?.resize()
      lineChart?.resize()
    }
    
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('resize', handleResize)
      // 销毁图表实例
      barChart?.dispose()
      pieChart?.dispose()
      lineChart?.dispose()
    }
  }, [])
  
  // 初始化柱状图：融资案例分布
  const initBarChart = () => {
    if (barChartRef.current) {
      barChart = echarts.init(barChartRef.current)
      
      const option = {
        title: {
          text: '融资案例分布',
          left: 'center',
          textStyle: {
            fontSize: 14
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月'],
          axisLabel: {
            fontSize: 12
          }
        },
        yAxis: {
          type: 'value',
          name: '案例数量(笔)',
          axisLabel: {
            fontSize: 12
          }
        },
        series: [{
          name: '融资案例',
          type: 'bar',
          data: [12, 20, 15, 25, 30, 40],
          itemStyle: {
            color: '#52c41a'
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 10
          }
        }]
      }
      
      barChart.setOption(option)
    }
  }
  
  // 初始化饼图：行业分布
  const initPieChart = () => {
    if (pieChartRef.current) {
      pieChart = echarts.init(pieChartRef.current)
      
      const option = {
        title: {
          text: '行业分布',
          left: 'center',
          textStyle: {
            fontSize: 14
          }
        },
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          textStyle: {
            fontSize: 12
          }
        },
        series: [{ 
          name: '行业占比',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['60%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: 35, name: '制造业', itemStyle: { color: '#1890ff' } },
            { value: 25, name: '贸易业', itemStyle: { color: '#52c41a' } },
            { value: 20, name: '服务业', itemStyle: { color: '#faad14' } },
            { value: 15, name: '农业', itemStyle: { color: '#722ed1' } },
            { value: 5, name: '其他', itemStyle: { color: '#eb2f96' } }
          ]
        }]
      }
      
      pieChart.setOption(option)
    }
  }
  
  // 初始化折线图：平台增长趋势
  const initLineChart = () => {
    if (lineChartRef.current) {
      lineChart = echarts.init(lineChartRef.current)
      
      const option = {
        title: {
          text: '平台增长趋势',
          left: 'center',
          textStyle: {
            fontSize: 14
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['1月', '2月', '3月', '4月', '5月', '6月'],
          axisLabel: {
            fontSize: 12
          }
        },
        yAxis: {
          type: 'value',
          name: '服务企业数',
          axisLabel: {
            fontSize: 12
          }
        },
        series: [{
          name: '累计服务企业数',
          type: 'line',
          data: [50, 120, 200, 350, 550, 800],
          smooth: true,
          itemStyle: {
            color: '#1890ff'
          }
        }]
      }
      
      lineChart.setOption(option)
    }
  }
  
  return (
    <Card title={<><TrophyOutlined /> 真实融资案例数据看板</>} className="case-dashboard">
      {/* 核心指标 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title={<><UsersOutlined /> 累计服务企业数</>}
              value={850}
              valueStyle={{ color: '#1890ff' }}
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title={<><DollarCircleOutlined /> 累计放款金额</>}
              value={58000000}
              suffix="元"
              formatter={value => value.toLocaleString()}
              valueStyle={{ color: '#52c41a' }}
              prefix={<DollarCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title={<><ClockCircleOutlined /> 平均融资时长</>}
              value={2.8}
              suffix="天"
              valueStyle={{ color: '#faad14' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title={<><BarChartOutlined /> 融资成功率</>}
              value={92}
              suffix="%"
              valueStyle={{ color: '#722ed1' }}
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
      </Row>
      
      {/* 数据可视化图表 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title={<><BarChartOutlined /> 融资案例分布</>}>
            <div ref={barChartRef} style={{ width: '100%', height: 250 }}></div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title={<><PieChartOutlined /> 行业分布</>}>
            <div ref={pieChartRef} style={{ width: '100%', height: 250 }}></div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title={<><LineChartOutlined /> 平台增长趋势</>}>
            <div ref={lineChartRef} style={{ width: '100%', height: 250 }}></div>
          </Card>
        </Col>
      </Row>
      
      {/* 典型案例展示 */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card title="典型融资案例">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8}>
                <Card className="case-card">
                  <h4>案例一：某制造企业融资</h4>
                  <p>融资金额：2,000,000元</p>
                  <p>融资时长：2天</p>
                  <p>风险等级：低风险</p>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card className="case-card">
                  <h4>案例二：某贸易企业融资</h4>
                  <p>融资金额：3,500,000元</p>
                  <p>融资时长：3天</p>
                  <p>风险等级：中风险</p>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card className="case-card">
                  <h4>案例三：某服务企业融资</h4>
                  <p>融资金额：1,200,000元</p>
                  <p>融资时长：1.5天</p>
                  <p>风险等级：低风险</p>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </Card>
  )
}

export default CaseDashboard