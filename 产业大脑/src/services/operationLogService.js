const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('../config/database');

/**
 * 操作日志服务
 * 提供全面的系统操作日志记录和查询功能
 */
class OperationLogService {
  constructor() {
    this.logDirectory = process.env.LOG_DIR || '../logs';
    this.logFileName = 'operation.log';
    this.logFilePath = path.join(__dirname, this.logDirectory, this.logFileName);
    
    // 确保日志目录存在
    this.ensureLogDirectoryExists();
    
    // 日志级别
    this.logLevels = {
      DEBUG: 'DEBUG',
      INFO: 'INFO',
      WARNING: 'WARNING',
      ERROR: 'ERROR',
      CRITICAL: 'CRITICAL'
    };
    
    // 操作类型
    this.operationTypes = {
      // 用户操作
      USER_LOGIN: '用户登录',
      USER_LOGOUT: '用户登出',
      USER_REGISTER: '用户注册',
      USER_UPDATE: '用户信息更新',
      USER_DELETE: '用户删除',
      PASSWORD_CHANGE: '密码修改',
      PASSWORD_RESET: '密码重置',
      
      // 融资操作
      FINANCING_APPLY: '融资申请',
      FINANCING_APPROVE: '融资审批',
      FINANCING_REJECT: '融资拒绝',
      FINANCING_CANCEL: '融资取消',
      
      // 数据操作
      DATA_UPLOAD: '数据上传',
      DATA_DOWNLOAD: '数据下载',
      DATA_EXPORT: '数据导出',
      DATA_DELETE: '数据删除',
      DATA_MODIFY: '数据修改',
      
      // 合约操作
      CONTRACT_CREATE: '合约创建',
      CONTRACT_EXECUTE: '合约执行',
      CONTRACT_TERMINATE: '合约终止',
      
      // 系统操作
      SYSTEM_BACKUP: '系统备份',
      SYSTEM_RESTORE: '系统恢复',
      SYSTEM_CONFIG: '系统配置修改',
      SYSTEM_UPGRADE: '系统升级',
      
      // 安全操作
      SECURITY_VIOLATION: '安全违规',
      SECURITY_ALERT: '安全告警',
      ACCESS_DENIED: '访问拒绝',
      PRIVILEGE_ESCALATION: '权限提升',
      
      // 数据源操作
      DATASOURCE_CONNECT: '数据源连接',
      DATASOURCE_DISCONNECT: '数据源断开',
      DATASOURCE_SYNC: '数据源同步',
      
      // 授权操作
      AUTHORIZATION_GRANT: '授权授予',
      AUTHORIZATION_REVOKE: '授权撤销',
      AUTHORIZATION_MODIFY: '授权修改'
    };
    
    // 操作模块
    this.operationModules = {
      USER_MANAGEMENT: '用户管理',
      AUTHENTICATION: '身份认证',
      FINANCING: '融资管理',
      DATA_MANAGEMENT: '数据管理',
      CONTRACT_MANAGEMENT: '合约管理',
      SYSTEM_MANAGEMENT: '系统管理',
      SECURITY_MANAGEMENT: '安全管理',
      DATASOURCE_MANAGEMENT: '数据源管理',
      AUTHORIZATION_MANAGEMENT: '授权管理'
    };
  }

  /**
   * 确保日志目录存在
   */
  ensureLogDirectoryExists() {
    try {
      const logDir = path.dirname(this.logFilePath);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
        console.log(`Created operation log directory: ${logDir}`);
      }
    } catch (error) {
      console.error('Failed to create operation log directory:', error);
    }
  }

  /**
   * 记录操作日志到文件
   * @param {Object} logData - 日志数据
   * @param {string} logData.operationType - 操作类型
   * @param {string} logData.userId - 用户ID
   * @param {string} logData.userName - 用户名
   * @param {string} logData.module - 操作模块
   * @param {string} logData.level - 日志级别
   * @param {string} logData.description - 操作描述
   * @param {Object} logData.details - 操作详情
   * @param {string} logData.ipAddress - IP地址
   * @param {string} logData.userAgent - 用户代理
   */
  logToFile(logData) {
    const {
      operationType,
      userId = null,
      userName = null,
      module = null,
      level = this.logLevels.INFO,
      description = '',
      details = {},
      ipAddress = null,
      userAgent = null
    } = logData;
    
    const logEntry = {
      id: this.generateLogId(),
      timestamp: new Date().toISOString(),
      operationType,
      userId,
      userName,
      module,
      level,
      description,
      details,
      ipAddress,
      userAgent,
      sessionId: this.getSessionId(req)
    };
    
    try {
      const logLine = JSON.stringify(logEntry) + '\n';
      fs.appendFileSync(this.logFilePath, logLine);
      console.log(`Operation log recorded: ${operationType} by ${userName || userId}`);
    } catch (error) {
      console.error('Failed to write operation log:', error);
    }
  }

  /**
   * 记录操作日志到数据库
   * @param {Object} logData - 日志数据
   */
  async logToDatabase(logData) {
    const {
      operationType,
      userId = null,
      userName = null,
      module = null,
      level = this.logLevels.INFO,
      description = '',
      details = {},
      ipAddress = null,
      userAgent = null
    } = logData;
    
    try {
      const sql = `
        INSERT INTO operation_logs (
          id, timestamp, operation_type, user_id, user_name, 
          module, level, description, details, 
          ip_address, user_agent, session_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const connection = await pool.getConnection();
      const logId = this.generateLogId();
      const timestamp = new Date();
      const detailsJson = JSON.stringify(details);
      
      try {
        await connection.execute(sql, [
          logId, timestamp, operationType, userId, userName,
          module, level, description, detailsJson,
          ipAddress, userAgent, this.getSessionId(req)
        ]);
        console.log(`Operation log saved to database: ${operationType} by ${userName || userId}`);
        return logId;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Failed to save operation log to database:', error);
      // 回退到文件日志
      this.logToFile(logData);
      return null;
    }
  }

  /**
   * 记录操作日志（同时记录到文件和数据库）
   * @param {Object} logData - 日志数据
   * @param {object} req - 请求对象（可选）
   */
  async log(logData, req = null) {
    // 如果有请求对象，提取请求信息
    if (req) {
      logData.ipAddress = req.ip || req.connection.remoteAddress;
      logData.userAgent = req.get('User-Agent');
    }
    
    // 异步记录到数据库
    this.logToDatabase(logData);
    
    // 同步记录到文件（确保即使数据库失败也有记录）
    this.logToFile(logData);
  }

  /**
   * 生成日志ID
   * @returns {string} 日志ID
   */
  generateLogId() {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * 获取会话ID
   * @param {object} req - 请求对象
   * @returns {string} 会话ID
   */
  getSessionId(req) {
    if (req && req.session) {
      return req.session.id || null;
    }
    return null;
  }

  /**
   * 查询操作日志
   * @param {Object} queryParams - 查询参数
   * @returns {Promise<Array>} 日志列表
   */
  async queryLogs(queryParams = {}) {
    const {
      userId = null,
      operationType = null,
      module = null,
      level = null,
      startTime = null,
      endTime = null,
      page = 1,
      limit = 50
    } = queryParams;
    
    try {
      // 构建WHERE条件
      const conditions = [];
      const params = [];
      
      if (userId) {
        conditions.push('user_id = ?');
        params.push(userId);
      }
      
      if (operationType) {
        conditions.push('operation_type = ?');
        params.push(operationType);
      }
      
      if (module) {
        conditions.push('module = ?');
        params.push(module);
      }
      
      if (level) {
        conditions.push('level = ?');
        params.push(level);
      }
      
      if (startTime) {
        conditions.push('timestamp >= ?');
        params.push(startTime);
      }
      
      if (endTime) {
        conditions.push('timestamp <= ?');
        params.push(endTime);
      }
      
      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      
      const sql = `
        SELECT * FROM operation_logs 
        ${whereClause}
        ORDER BY timestamp DESC
        LIMIT ? OFFSET ?
      `;
      
      const connection = await pool.getConnection();
      try {
        const offset = (page - 1) * limit;
        const [rows] = await connection.execute(sql, [...params, limit, offset]);
        
        // 解析details JSON字段
        return rows.map(row => ({
          ...row,
          details: typeof row.details === 'string' ? JSON.parse(row.details) : row.details
        }));
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Failed to query operation logs:', error);
      throw error;
    }
  }

  /**
   * 获取操作日志统计
   * @param {Object} queryParams - 查询参数
   * @returns {Promise<Object>} 统计数据
   */
  async getLogStatistics(queryParams = {}) {
    const {
      userId = null,
      operationType = null,
      module = null,
      startTime = null,
      endTime = null
    } = queryParams;
    
    try {
      // 构建WHERE条件
      const conditions = [];
      const params = [];
      
      if (userId) {
        conditions.push('user_id = ?');
        params.push(userId);
      }
      
      if (operationType) {
        conditions.push('operation_type = ?');
        params.push(operationType);
      }
      
      if (module) {
        conditions.push('module = ?');
        params.push(module);
      }
      
      if (startTime) {
        conditions.push('timestamp >= ?');
        params.push(startTime);
      }
      
      if (endTime) {
        conditions.push('timestamp <= ?');
        params.push(endTime);
      }
      
      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      
      // 按操作类型统计
      const typeStatsSql = `
        SELECT operation_type, COUNT(*) as count
        FROM operation_logs 
        ${whereClause}
        GROUP BY operation_type
        ORDER BY count DESC
      `;
      
      // 按用户统计
      const userStatsSql = `
        SELECT user_name, COUNT(*) as count
        FROM operation_logs 
        ${whereClause}
        GROUP BY user_name
        ORDER BY count DESC
        LIMIT 10
      `;
      
      // 按级别统计
      const levelStatsSql = `
        SELECT level, COUNT(*) as count
        FROM operation_logs 
        ${whereClause}
        GROUP BY level
      `;
      
      // 按模块统计
      const moduleStatsSql = `
        SELECT module, COUNT(*) as count
        FROM operation_logs 
        ${whereClause}
        GROUP BY module
      `;
      
      const connection = await pool.getConnection();
      try {
        const [typeStats] = await connection.execute(typeStatsSql, params);
        const [userStats] = await connection.execute(userStatsSql, params);
        const [levelStats] = await connection.execute(levelStatsSql, params);
        const [moduleStats] = await connection.execute(moduleStatsSql, params);
        
        return {
          operationTypeStats: typeStats,
          userStats: userStats,
          levelStats: levelStats,
          moduleStats: moduleStats
        };
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Failed to get log statistics:', error);
      throw error;
    }
  }

  /**
   * 导出操作日志
   * @param {Object} queryParams - 查询参数
   * @param {string} format - 导出格式（csv, json, excel）
   * @returns {Promise<string>} 文件路径
   */
  async exportLogs(queryParams = {}, format = 'json') {
    try {
      // 获取日志数据
      const logs = await this.queryLogs({ ...queryParams, limit: 10000 });
      
      // 确保导出目录存在
      const exportDir = path.join(__dirname, '../exports');
      if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
      }
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      const filename = `operation_logs_${timestamp}.${format}`;
      const filePath = path.join(exportDir, filename);
      
      if (format === 'json') {
        fs.writeFileSync(filePath, JSON.stringify(logs, null, 2));
      } else if (format === 'csv') {
        const csvHeaders = Object.keys(logs[0]).join(',');
        const csvData = logs.map(log => 
          Object.values(log).map(value => 
            typeof value === 'string' ? `"${value}"` : value
          ).join(',')
        ).join('\n');
        fs.writeFileSync(filePath, csvHeaders + '\n' + csvData);
      }
      
      return filePath;
    } catch (error) {
      console.error('Failed to export operation logs:', error);
      throw error;
    }
  }

  /**
   * 清理旧日志
   * @param {number} days - 保留天数
   * @returns {Promise<number>} 删除的记录数
   */
  async cleanupOldLogs(days = 90) {
    try {
      const sql = `
        DELETE FROM operation_logs 
        WHERE timestamp < DATE_SUB(NOW(), INTERVAL ? DAY)
      `;
      
      const connection = await pool.getConnection();
      try {
        const [result] = await connection.execute(sql, [days]);
        const deletedCount = result.affectedRows;
        console.log(`Cleaned up ${deletedCount} old operation log entries`);
        return deletedCount;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Failed to cleanup old operation logs:', error);
      throw error;
    }
  }

  /**
   * 获取操作类型列表
   * @returns {Object} 操作类型映射
   */
  getOperationTypes() {
    return this.operationTypes;
  }

  /**
   * 获取操作模块列表
   * @returns {Object} 操作模块映射
   */
  getOperationModules() {
    return this.operationModules;
  }

  /**
   * 记录用户操作
   * @param {string} operationType - 操作类型
   * @param {string} userId - 用户ID
   * @param {string} userName - 用户名
   * @param {string} description - 操作描述
   * @param {object} details - 操作详情
   * @param {object} req - 请求对象
   */
  async logUserOperation(operationType, userId, userName, description = '', details = {}, req = null) {
    return this.log({
      operationType,
      userId,
      userName,
      module: this.operationModules.USER_MANAGEMENT,
      level: this.logLevels.INFO,
      description,
      details,
      req
    });
  }

  /**
   * 记录融资操作
   * @param {string} operationType - 操作类型
   * @param {string} userId - 用户ID
   * @param {string} userName - 用户名
   * @param {string} description - 操作描述
   * @param {object} details - 操作详情
   * @param {object} req - 请求对象
   */
  async logFinancingOperation(operationType, userId, userName, description = '', details = {}, req = null) {
    return this.log({
      operationType,
      userId,
      userName,
      module: this.operationModules.FINANCING,
      level: this.logLevels.INFO,
      description,
      details,
      req
    });
  }

  /**
   * 记录数据操作
   * @param {string} operationType - 操作类型
   * @param {string} userId - 用户ID
   * @param {string} userName - 用户名
   * @param {string} description - 操作描述
   * @param {object} details - 操作详情
   * @param {object} req - 请求对象
   */
  async logDataOperation(operationType, userId, userName, description = '', details = {}, req = null) {
    return this.log({
      operationType,
      userId,
      userName,
      module: this.operationModules.DATA_MANAGEMENT,
      level: this.logLevels.INFO,
      description,
      details,
      req
    });
  }

  /**
   * 记录安全操作
   * @param {string} operationType - 操作类型
   * @param {string} userId - 用户ID
   * @param {string} userName - 用户名
   * @param {string} level - 日志级别
   * @param {string} description - 操作描述
   * @param {object} details - 操作详情
   * @param {object} req - 请求对象
   */
  async logSecurityOperation(operationType, userId, userName, level, description = '', details = {}, req = null) {
    return this.log({
      operationType,
      userId,
      userName,
      module: this.operationModules.SECURITY_MANAGEMENT,
      level,
      description,
      details,
      req
    });
  }
}

module.exports = OperationLogService;