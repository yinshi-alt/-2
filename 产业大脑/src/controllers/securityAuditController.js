const express = require('express');
const router = express.Router();

// 导入认证中间件
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Security Audit
 *   description: 安全审计相关接口
 */

/**
 * @swagger
 * /api/security-audit/logs:
 *   get:
 *     summary: 获取审计日志列表
 *     tags: [Security Audit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         description: 页码
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: pageSize
 *         in: query
 *         description: 每页数量
 *         schema:
 *           type: integer
 *           default: 20
 *       - name: action
 *         in: query
 *         description: 操作类型
 *         schema:
 *           type: string
 *       - name: level
 *         in: query
 *         description: 日志级别 (INFO/WARNING/ERROR/CRITICAL)
 *         schema:
 *           type: string
 *       - name: startTime
 *         in: query
 *         description: 开始时间 (ISO格式)
 *         schema:
 *           type: string
 *       - name: endTime
 *         in: query
 *         description: 结束时间 (ISO格式)
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 获取成功
 *       401:
 *         description: 未授权
 *       403:
 *         description: 权限不足
 */
router.get('/logs', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    // 从请求中获取过滤条件
    const { page, pageSize, action, level, startTime, endTime } = req.query;
    
    // 获取审计服务实例
    const auditService = req.app.get('auditService');
    
    // 查询审计日志
    const result = auditService.getAuditLogs({
      page: parseInt(page) || 1,
      pageSize: parseInt(pageSize) || 20,
      action,
      level,
      startTime,
      endTime
    });
    
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/security-audit/logs/latest:
 *   get:
 *     summary: 获取最新审计日志
 *     tags: [Security Audit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: 日志数量限制
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: 获取成功
 *       401:
 *         description: 未授权
 *       403:
 *         description: 权限不足
 */
router.get('/logs/latest', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    // 获取审计服务实例
    const auditService = req.app.get('auditService');
    
    // 查询最新审计日志
    const result = auditService.getAuditLogs({
      page: 1,
      pageSize: parseInt(req.query.limit) || 50
    });
    
    res.status(200).json({ success: true, data: result.logs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/security-audit/stats:
 *   get:
 *     summary: 获取审计日志统计信息
 *     tags: [Security Audit]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 获取成功
 *       401:
 *         description: 未授权
 *       403:
 *         description: 权限不足
 */
router.get('/stats', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    // 获取审计服务实例
    const auditService = req.app.get('auditService');
    
    // 查询所有审计日志
    const allLogs = auditService.getAuditLogs({ page: 1, pageSize: 1000 });
    
    // 计算统计信息
    const stats = {
      total: allLogs.total,
      byLevel: {
        INFO: 0,
        WARNING: 0,
        ERROR: 0,
        CRITICAL: 0
      },
      byAction: {},
      today: 0,
      thisWeek: 0
    };
    
    // 今天和本周的时间戳
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisWeek = new Date();
    thisWeek.setDate(thisWeek.getDate() - thisWeek.getDay());
    thisWeek.setHours(0, 0, 0, 0);
    
    // 统计日志
    allLogs.logs.forEach(log => {
      // 按级别统计
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
      
      // 按操作类型统计
      stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1;
      
      // 统计今天的日志
      const logDate = new Date(log.timestamp);
      if (logDate >= today) {
        stats.today++;
      }
      
      // 统计本周的日志
      if (logDate >= thisWeek) {
        stats.thisWeek++;
      }
    });
    
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/security-audit/overview:
 *   get:
 *     summary: 获取安全审计概览
 *     tags: [Security Audit]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 获取成功
 *       401:
 *         description: 未授权
 *       403:
 *         description: 权限不足
 */
router.get('/overview', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    // 获取审计服务实例
    const auditService = req.app.get('auditService');
    
    // 获取最新的安全事件
    const latestEvents = auditService.getAuditLogs({ 
      page: 1, 
      pageSize: 10,
      level: ['ERROR', 'CRITICAL'].join(',')
    });
    
    // 获取登录失败记录
    const failedLogins = auditService.getAuditLogs({ 
      page: 1, 
      pageSize: 10,
      action: 'USER_LOGIN',
      result: 'FAILURE'
    });
    
    // 获取系统错误记录
    const systemErrors = auditService.getAuditLogs({ 
      page: 1, 
      pageSize: 10,
      action: 'SYSTEM_ERROR'
    });
    
    res.status(200).json({ 
      success: true, 
      data: {
        latestEvents: latestEvents.logs,
        failedLogins: failedLogins.logs,
        systemErrors: systemErrors.logs
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;