// Vercel Serverless Function for API
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

// 导入数据库配置（简化版）
const db = {
  query: async (sql, params = []) => {
    // 这里应该连接真实数据库，为了演示使用模拟数据
    console.log('SQL Query:', sql);
    console.log('Parameters:', params);
    
    // 模拟数据库查询
    if (sql.includes('SELECT COUNT(*)')) {
      return [{ count: 100 }];
    } else if (sql.includes('INSERT INTO')) {
      return [{ insertId: 'mock_id_' + Date.now() }];
    } else {
      return [];
    }
  }
};

// 创建Express应用
const app = express();

// 配置中间件
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 导入路由（简化版）
const mockRoutes = (req, res, next) => {
  // 模拟API响应
  const { url, method } = req;
  
  // 设置通用响应头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // 处理OPTIONS请求
  if (method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // 模拟不同的API端点
  if (url.startsWith('/api/auth/login') && method === 'POST') {
    return res.json({
      success: true,
      data: {
        token: 'mock_token_' + Date.now(),
        user: {
          id: 'user_001',
          username: 'demo_user',
          role: 'enterprise',
          name: '演示企业'
        }
      }
    });
  }
  
  if (url.startsWith('/api/feedback') && method === 'POST') {
    return res.json({
      success: true,
      message: '反馈提交成功，我们将在24小时内回复您！',
      data: { id: 'fb_' + Date.now() }
    });
  }
  
  if (url.startsWith('/api/data/enterprise') && method === 'GET') {
    return res.json({
      success: true,
      data: {
        list: [
          {
            id: 'ent_001',
            name: '示例科技有限公司',
            registrationNumber: '91110000000000001X',
            legalRepresentative: '张三',
            registeredCapital: '1000万',
            establishmentDate: '2020-01-01',
            businessScope: '技术开发、技术咨询、技术服务',
            status: 'active'
          },
          {
            id: 'ent_002',
            name: '测试创新企业',
            registrationNumber: '91110000000000002Y',
            legalRepresentative: '李四',
            registeredCapital: '500万',
            establishmentDate: '2021-06-15',
            businessScope: '软件开发、数据处理',
            status: 'active'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 10,
          total: 100,
          totalPages: 10
        }
      }
    });
  }
  
  if (url.startsWith('/api/dashboard/overview') && method === 'GET') {
    return res.json({
      success: true,
      data: {
        enterpriseCount: 1250,
        financingCount: 380,
        totalAmount: '5.2亿',
        todayNew: 12
      }
    });
  }
  
  // 默认响应
  return res.status(404).json({
    success: false,
    message: 'API端点不存在'
  });
};

// 使用模拟路由
app.use(mockRoutes);

// 健康检查端点
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// 导出为Vercel Serverless Function
module.exports = (req, res) => {
  app(req, res);
};