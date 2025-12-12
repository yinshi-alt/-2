const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const os = require('os');

// 导入安全服务
const SecurityService = require('./services/securityService');

// 导入审计服务
const AuditService = require('./services/auditService');

// 导入URL令牌处理中间件
const urlTokenMiddleware = require('./middleware/urlTokenMiddleware');

// 导入CDN适配和响应优化中间件
const cdnMiddleware = require('./middleware/cdnMiddleware');

// 导入缓存中间件
const {
  responseCache,
  userSessionCache,
  riskAssessmentCache,
  dataSourceCache,
  cacheStats,
  cacheManagement
} = require('./middleware/cacheMiddleware');

// 导入数据脱敏中间件
const {
  createDataMaskingMiddleware
} = require('./services/dataMaskingService');

// 加载环境变量
dotenv.config();

// 导入数据库配置
const db = require('./config/database');

// 创建Express应用
const app = express();

// 初始化安全服务
const securityService = new SecurityService();

// 初始化审计服务
const auditService = new AuditService();

// 配置中间件
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 将服务实例添加到应用，以便在路由和中间件中使用
app.set('securityService', securityService);
app.set('auditService', auditService);

// 设置静态文件目录
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 应用CDN适配和响应优化中间件
app.use(cdnMiddleware);

// 应用URL令牌处理中间件
app.use(urlTokenMiddleware);

// 导入路由
const routes = require('./controllers');
const cacheRoutes = require('./routes/cacheRoutes');
const indexOptimizationRoutes = require('./routes/indexOptimizationRoutes');
const dataMaskingRoutes = require('./routes/dataMaskingRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

// 应用全局缓存中间件（用户会话）
app.use(userSessionCache);

// 应用数据脱敏中间件（对敏感数据的API响应）
app.use('/api', createDataMaskingMiddleware(['password', 'idCard', 'phone', 'email', 'bankCard']));

// 注册路由
app.use('/api', routes);
app.use('/api/cache', cacheRoutes);
app.use('/api/optimization', indexOptimizationRoutes);
app.use('/api/masking', dataMaskingRoutes);
app.use('/api/feedback', feedbackRoutes);

// 健康检查接口
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 系统告警配置
const ALERT_THRESHOLDS = {
  CPU: 80,  // CPU使用率阈值（%）
  MEMORY: 90,  // 内存使用率阈值（%）
  LOAD_AVG: 4  // 系统负载阈值
};

// 告警日志记录
function logAlert(alertType, message, details) {
  const alert = {
    timestamp: new Date().toISOString(),
    type: alertType,
    message: message,
    details: details
  };
  console.error('ALERT:', JSON.stringify(alert));
  // 这里可以扩展告警方式，如邮件、短信、企业微信等
}

// 系统监控接口
app.get('/api/monitoring/system', (req, res) => {
  // 获取系统信息
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;
  const memoryUsage = (usedMemory / totalMemory * 100).toFixed(2);
  
  // 获取CPU信息
  const cpus = os.cpus();
  const cpuUsage = cpus.map((cpu, index) => {
    const total = Object.values(cpu.times).reduce((acc, val) => acc + val, 0);
    const idle = cpu.times.idle;
    return {
      cpu: index,
      usage: ((1 - idle / total) * 100).toFixed(2)
    };
  });
  
  // 获取系统负载
  const loadavg = os.loadavg();
  
  // 获取系统运行时间
  const uptime = os.uptime();
  
  // 检查告警阈值
  const alerts = [];
  
  // 检查内存使用率
  if (parseFloat(memoryUsage) > ALERT_THRESHOLDS.MEMORY) {
    const alertMessage = `内存使用率过高: ${memoryUsage}%，超过阈值 ${ALERT_THRESHOLDS.MEMORY}%`;
    logAlert('MEMORY_HIGH', alertMessage, {
      memoryUsage: memoryUsage,
      totalMemory: totalMemory,
      freeMemory: freeMemory,
      usedMemory: usedMemory
    });
    alerts.push({ type: 'MEMORY_HIGH', message: alertMessage });
  }
  
  // 检查CPU使用率
  const highCpuCores = cpuUsage.filter(cpu => parseFloat(cpu.usage) > ALERT_THRESHOLDS.CPU);
  if (highCpuCores.length > 0) {
    const alertMessage = `CPU使用率过高，${highCpuCores.length}个核心超过阈值 ${ALERT_THRESHOLDS.CPU}%`;
    logAlert('CPU_HIGH', alertMessage, { highCpuCores: highCpuCores });
    alerts.push({ type: 'CPU_HIGH', message: alertMessage });
  }
  
  // 检查系统负载
  if (loadavg[0] > ALERT_THRESHOLDS.LOAD_AVG) {
    const alertMessage = `系统负载过高: ${loadavg[0]}，超过阈值 ${ALERT_THRESHOLDS.LOAD_AVG}`;
    logAlert('LOAD_HIGH', alertMessage, { loadavg: loadavg });
    alerts.push({ type: 'LOAD_HIGH', message: alertMessage });
  }
  
  res.status(200).json({
    timestamp: new Date().toISOString(),
    memory: {
      total: totalMemory,
      free: freeMemory,
      used: usedMemory,
      usage: `${memoryUsage}%`
    },
    cpu: {
      count: cpus.length,
      usage: cpuUsage,
      loadavg: loadavg
    },
    uptime: uptime,
    alerts: alerts,
    thresholds: ALERT_THRESHOLDS
  });
});

// 接口响应时间监控中间件 - 增强版，支持完整请求链路追踪
app.use((req, res, next) => {
  // 生成请求ID，用于追踪完整链路
  const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // 请求开始时间
  const start = Date.now();
  
  // 记录请求开始日志
  console.log(`[${new Date().toISOString()}] ${requestId} REQUEST ${req.method} ${req.originalUrl}`);
  console.log(`[${new Date().toISOString()}] ${requestId} CLIENT IP: ${req.ip}`);
  console.log(`[${new Date().toISOString()}] ${requestId} USER AGENT: ${req.get('User-Agent')}`);
  
  // 如果有请求体，记录请求体摘要（避免记录敏感数据）
  if (req.body && Object.keys(req.body).length > 0) {
    const bodyKeys = Object.keys(req.body).join(', ');
    console.log(`[${new Date().toISOString()}] ${requestId} REQUEST BODY KEYS: ${bodyKeys}`);
  }
  
  // 记录请求结束日志
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${requestId} RESPONSE ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    console.log(`[${new Date().toISOString()}] ${requestId} RESPONSE HEADERS: Content-Type=${res.get('Content-Type')}, Content-Length=${res.get('Content-Length')}`);
    
    // 记录API访问审计日志
    const auditService = req.app.get('auditService');
    auditService.logApiAccess({
      userId: req.user ? req.user.id : 'anonymous',
      userName: req.user ? req.user.username : 'anonymous',
      ip: req.ip,
      apiPath: req.originalUrl,
      method: req.method,
      status: res.statusCode,
      responseTime: duration,
      userAgent: req.get('User-Agent'),
      requestId: requestId
    });
  });
  
  // 记录请求错误日志
  res.on('error', (err) => {
    const duration = Date.now() - start;
    console.error(`[${new Date().toISOString()}] ${requestId} ERROR ${req.method} ${req.originalUrl} ${duration}ms`);
    console.error(`[${new Date().toISOString()}] ${requestId} ERROR DETAILS: ${err.message}`);
    
    // 记录系统错误审计日志
    const auditService = req.app.get('auditService');
    auditService.logSystemError({
      userId: req.user ? req.user.id : 'anonymous',
      userName: req.user ? req.user.username : 'anonymous',
      ip: req.ip,
      resource: req.originalUrl,
      errorMessage: err.message,
      errorStack: err.stack,
      requestId: requestId,
      userAgent: req.get('User-Agent')
    });
  });
  
  // 将请求ID添加到响应头，方便客户端追踪
  res.setHeader('X-Request-Id', requestId);
  
  next();
});

// 404处理 - 增强版，提供更详细的错误信息
app.use((req, res) => {
  // 生成请求ID
  const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // 记录404错误日志
  console.error(`[${new Date().toISOString()}] ${requestId} 404 NOT FOUND ${req.method} ${req.originalUrl}`);
  console.error(`[${new Date().toISOString()}] ${requestId} CLIENT IP: ${req.ip}`);
  
  // 返回友好的404错误信息
  res.status(404).json({
    error: {
      code: 404,
      message: '请求的接口不存在',
      requestId: requestId,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method,
      suggestion: '请检查接口URL是否正确，或参考API文档获取正确的接口路径'
    }
  });
});

// 全局错误处理 - 增强版，提供更详细的错误信息和安全防护
app.use((err, req, res, next) => {
  // 生成请求ID
  const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // 记录错误日志，包含完整的错误堆栈
  console.error(`[${new Date().toISOString()}] ${requestId} 500 INTERNAL ERROR ${req.method} ${req.originalUrl}`);
  console.error(`[${new Date().toISOString()}] ${requestId} ERROR STACK: ${err.stack}`);
  
  // 记录系统错误审计日志
  const auditService = req.app.get('auditService');
  auditService.logSystemError({
    userId: req.user ? req.user.id : 'anonymous',
    userName: req.user ? req.user.username : 'anonymous',
    ip: req.ip,
    resource: req.originalUrl,
    errorMessage: err.message,
    errorStack: err.stack,
    requestId: requestId,
    userAgent: req.get('User-Agent')
  });
  
  // 根据错误类型返回不同的错误信息
  let errorMessage = '服务器内部错误';
  let errorCode = 500;
  
  // 安全处理：在生产环境中不返回详细的错误信息
  const isProduction = process.env.NODE_ENV === 'production';
  
  // 返回友好的错误信息，同时保护服务器敏感信息
  res.status(errorCode).json({
    error: {
      code: errorCode,
      message: isProduction ? errorMessage : err.message,
      requestId: requestId,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method,
      suggestion: isProduction ? '请稍后重试，或联系系统管理员' : '请检查请求参数和服务器状态'
    }
  });
});

// 初始化系统
async function initSystem() {
  try {
    // 测试数据库连接 - 仅在生产环境启用
    // await db.testConnection();
    
    // 初始化数据库表 - 仅在生产环境启用
    // await db.initDatabase();
    
    // 设置数据备份 - 仅在生产环境启用
    // db.setupBackup();
    
    // 启动服务器
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`服务器正在运行，端口: ${PORT}`);
      console.log(`环境: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('系统初始化失败:', error);
    process.exit(1);
  }
}

// 只在直接运行时启动系统，导入时不启动
if (require.main === module) {
  initSystem();
}

module.exports = app;