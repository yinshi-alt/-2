import React, { useEffect, useRef } from 'react'
import { Card, Row, Col, Statistic } from 'antd'
import { BarChartOutlined, PieChartOutlined, LineChartOutlined } from '@ant-design/icons'
import * as echarts from 'echarts'

const RiskDashboard = () => {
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
    // 柱状图：融资申请企业的链上交易流水
    initBarChart()
    
    // 饼图：风险等级分布
    initPieChart()
    
    // 折线图：核心企业信用背书趋势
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
  
  // 初始化柱状图：融资申请企业的链上交易流水
  const initBarChart = () => {
    if (barChartRef.current) {
      barChart = echarts.init(barChartRef.current)
      
      const option = {
        title: {
          text: '链上交易流水',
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
          data: ['企业A', '企业B', '企业C', '企业D', '企业E'],
          axisLabel: {
            fontSize: 12,
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: '交易金额(万元)',
          axisLabel: {
            fontSize: 12
          }
        },
        series: [{
          name: '交易金额',
          type: 'bar',
          data: [120, 200, 150, 80, 70],
          itemStyle: {
            color: '#1890ff'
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
  
  // 初始化饼图：风险等级分布
  const initPieChart = () => {
    if (pieChartRef.current) {
      pieChart = echarts.init(pieChartRef.current)
      
      const option = {
        title: {
          text: '风险等级分布',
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
          name: '风险等级',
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
            { value: 65, name: '低风险', itemStyle: { color: '#52c41a' } },
            { value: 25, name: '中风险', itemStyle: { color: '#faad14' } },
            { value: 10, name: '高风险', itemStyle: { color: '#f5222d' } }
          ]
        }]
      }
      
      pieChart.setOption(option)
    }
  }
  
  // 初始化折线图：核心企业信用背书趋势
  const initLineChart = () => {
    if (lineChartRef.current) {
      lineChart = echarts.init(lineChartRef.current)
      
      const option = {
        title: {
          text: '核心企业信用背书趋势',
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
          name: '背书金额(万元)',
          axisLabel: {
            fontSize: 12
          }
        },
        series: [{
          name: '核心企业A',
          type: 'line',
          stack: 'Total',
          data: [120, 132, 101, 134, 90, 230],
          itemStyle: {
            color: '#1890ff'
          }
        }, {
          name: '核心企业B',
          type: 'line',
          stack: 'Total',
          data: [220, 182, 191, 234, 290, 330],
          itemStyle: {
            color: '#52c41a'
          }
        }]
      }
      
      lineChart.setOption(option)
    }
  }
  
  return (
    <Card title={<><BarChartOutlined /> 风控数据看板</>} className="risk-dashboard">
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic
              title="待审核融资申请"
              value={12}
              suffix="笔"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic
              title="已通过申请金额"
              value={8500000}
              suffix="元"
              formatter={value => value.toLocaleString()}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic
              title="平均审核时间"
              value={2.5}
              suffix="小时"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic
              title="风险企业占比"
              value={3.2}
              suffix="%"
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title={<><PieChartOutlined /> 风险等级分布</>}>
            <div ref={pieChartRef} style={{ width: '100%', height: 300 }}></div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={<><BarChartOutlined /> 链上交易流水</>}>
            <div ref={barChartRef} style={{ width: '100%', height: 300 }}></div>
          </Card>
        </Col>
        <Col xs={24}>
          <Card title={<><LineChartOutlined /> 核心企业信用背书趋势</>}>
            <div ref={lineChartRef} style={{ width: '100%', height: 300 }}></div>
          </Card>
        </Col>
      </Row>
    </Card>
  )
}

export default RiskDashboard