import React from 'react'
import { Menu } from 'antd'
import { Link, useLocation } from 'react-router-dom'
import { HomeOutlined, DashboardOutlined } from '@ant-design/icons'

const Navbar = () => {
  const location = useLocation()

  // 导航菜单项
  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to="/">首页</Link>
    },
    {
      key: '/workbench',
      icon: <DashboardOutlined />,
      label: <Link to="/workbench">工作台</Link>
    }
  ]

  return (
    <div className="navbar">
      <Menu
        mode="horizontal"
        selectedKeys={[location.pathname]}
        items={menuItems}
        style={{ lineHeight: '64px' }}
      />
    </div>
  )
}

export default Navbar