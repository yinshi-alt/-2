const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// 加载环境变量
dotenv.config();

/**
 * 安全审计服务类
 * 负责记录系统操作日志，满足等保2.0的审计要求
 */
class AuditService {
  constructor() {
    this.logDirectory = process.env.AUDIT_LOG_DIR || '../logs';
    this.logFileName = 'audit.log';
    this.logFilePath = path.join(__dirname, this.logDirectory, this.logFileName);
    
    // 确保日志目录存在
    this.ensureLogDirectoryExists();
    
    // 审计日志级别
    this.logLevels = {
      INFO: 'INFO',
      WARNING: 'WARNING',
      ERROR: 'ERROR',
      CRITICAL: 'CRITICAL'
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
        console.log(`Created audit log directory: ${logDir}`);
      }
    } catch (error) {
      console.error('Failed to create audit log directory:', error);
    }
  }
  
  /**
   * 记录审计日志
   * @param {Object} logData - 日志数据
   * @param {string} logData.action - 操作类型
   * @param {string} logData.userId - 用户ID
   * @param {string} logData.userName - 用户名
   * @param {string} logData.ip - IP地址
   * @param {string} logData.resource - 操作资源
   * @param {string} logData.result - 操作结果
   * @param {string} logData.level - 日志级别
   * @param {Object} logData.details - 详细信息
   */
  logAudit(logData) {
    try {
      const { 
        action, 
        userId, 
        userName, 
        ip, 
        resource, 
        result, 
        level = this.logLevels.INFO, 
        details = {}
      } = logData;
      
      // 构建日志条目
      const logEntry = {
        timestamp: new Date().toISOString(),
        action,
        userId,
        userName,
        ip,
        resource,
        result,
        level,
        details
      };
      
      // 将日志条目写入文件
      const logLine = JSON.stringify(logEntry) + '\n';
      fs.appendFileSync(this.logFilePath, logLine);
      
      // 同时输出到控制台，方便开发调试
      console.log(`[AUDIT] ${logEntry.timestamp} ${logEntry.level} ${logEntry.action} - ${logEntry.result}`);
      
      return true;
    } catch (error) {
      console.error('Failed to write audit log:', error);
      return false;
    }
  }
  
  /**
   * 记录用户登录日志
   * @param {Object} loginData - 登录数据
   */
  logLogin(loginData) {
    return this.logAudit({
      action: 'USER_LOGIN',
      userId: loginData.userId || 'unknown',
      userName: loginData.userName || 'unknown',
      ip: loginData.ip,
      resource: 'AUTHENTICATION',
      result: loginData.success ? 'SUCCESS' : 'FAILURE',
      level: loginData.success ? this.logLevels.INFO : this.logLevels.WARNING,
      details: {
        userAgent: loginData.userAgent,
        error: loginData.error || ''
      }
    });
  }
  
  /**
   * 记录用户登出日志
   * @param {Object} logoutData - 登出数据
   */
  logLogout(logoutData) {
    return this.logAudit({
      action: 'USER_LOGOUT',
      userId: logoutData.userId || 'unknown',
      userName: logoutData.userName || 'unknown',
      ip: logoutData.ip,
      resource: 'AUTHENTICATION',
      result: 'SUCCESS',
      level: this.logLevels.INFO,
      details: {
        userAgent: logoutData.userAgent
      }
    });
  }
  
  /**
   * 记录API访问日志
   * @param {Object} accessData - API访问数据
   */
  logApiAccess(accessData) {
    return this.logAudit({
      action: 'API_ACCESS',
      userId: accessData.userId || 'anonymous',
      userName: accessData.userName || 'anonymous',
      ip: accessData.ip,
      resource: accessData.apiPath,
      result: accessData.status >= 200 && accessData.status < 400 ? 'SUCCESS' : 'FAILURE',
      level: accessData.status >= 500 ? this.logLevels.ERROR : this.logLevels.INFO,
      details: {
        method: accessData.method,
        status: accessData.status,
        responseTime: accessData.responseTime,
        userAgent: accessData.userAgent,
        requestId: accessData.requestId
      }
    });
  }
  
  /**
   * 记录资源访问日志
   * @param {Object} resourceData - 资源访问数据
   */
  logResourceAccess(resourceData) {
    return this.logAudit({
      action: 'RESOURCE_ACCESS',
      userId: resourceData.userId || 'anonymous',
      userName: resourceData.userName || 'anonymous',
      ip: resourceData.ip,
      resource: resourceData.resourcePath,
      result: resourceData.success ? 'SUCCESS' : 'FAILURE',
      level: resourceData.success ? this.logLevels.INFO : this.logLevels.WARNING,
      details: {
        resourceType: resourceData.resourceType,
        method: resourceData.method,
        userAgent: resourceData.userAgent
      }
    });
  }
  
  /**
   * 记录权限变更日志
   * @param {Object} permissionData - 权限变更数据
   */
  logPermissionChange(permissionData) {
    return this.logAudit({
      action: 'PERMISSION_CHANGE',
      userId: permissionData.operatorId,
      userName: permissionData.operatorName,
      ip: permissionData.ip,
      resource: 'PERMISSION_MANAGEMENT',
      result: permissionData.success ? 'SUCCESS' : 'FAILURE',
      level: this.logLevels.INFO,
      details: {
        targetUserId: permissionData.targetUserId,
        targetUserName: permissionData.targetUserName,
        permissionChange: permissionData.permissionChange,
        userAgent: permissionData.userAgent
      }
    });
  }
  
  /**
   * 记录数据操作日志
   * @param {Object} dataOperationData - 数据操作数据
   */
  logDataOperation(dataOperationData) {
    return this.logAudit({
      action: dataOperationData.operationType,
      userId: dataOperationData.userId,
      userName: dataOperationData.userName,
      ip: dataOperationData.ip,
      resource: dataOperationData.resourceType,
      result: dataOperationData.success ? 'SUCCESS' : 'FAILURE',
      level: dataOperationData.success ? this.logLevels.INFO : this.logLevels.ERROR,
      details: {
        dataId: dataOperationData.dataId,
        oldValue: dataOperationData.oldValue || {},
        newValue: dataOperationData.newValue || {},
        userAgent: dataOperationData.userAgent
      }
    });
  }
  
  /**
   * 记录系统异常日志
   * @param {Object} errorData - 异常数据
   */
  logSystemError(errorData) {
    return this.logAudit({
      action: 'SYSTEM_ERROR',
      userId: errorData.userId || 'system',
      userName: errorData.userName || 'system',
      ip: errorData.ip || 'localhost',
      resource: errorData.resource || 'system',
      result: 'FAILURE',
      level: this.logLevels.CRITICAL,
      details: {
        errorMessage: errorData.errorMessage,
        errorStack: errorData.errorStack,
        requestId: errorData.requestId,
        userAgent: errorData.userAgent
      }
    });
  }
  
  /**
   * 获取审计日志（支持分页和过滤）
   * @param {Object} filter - 过滤条件
   * @returns {Array} 审计日志列表
   */
  getAuditLogs(filter = {}) {
    try {
      const { page = 1, pageSize = 20, action, level, startTime, endTime } = filter;
      
      // 读取日志文件内容
      if (!fs.existsSync(this.logFilePath)) {
        return { logs: [], total: 0, page, pageSize };
      }
      
      const logContent = fs.readFileSync(this.logFilePath, 'utf8');
      const logLines = logContent.split('\n').filter(line => line.trim() !== '');
      
      // 解析日志条目
      const allLogs = logLines.map(line => {
        try {
          return JSON.parse(line);
        } catch (error) {
          console.error('Failed to parse log line:', error);
          return null;
        }
      }).filter(log => log !== null);
      
      // 应用过滤条件
      let filteredLogs = allLogs;
      
      if (action) {
        filteredLogs = filteredLogs.filter(log => log.action === action);
      }
      
      if (level) {
        filteredLogs = filteredLogs.filter(log => log.level === level);
      }
      
      if (startTime) {
        const startDate = new Date(startTime);
        filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) >= startDate);
      }
      
      if (endTime) {
        const endDate = new Date(endTime);
        filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= endDate);
      }
      
      // 按时间倒序排序（最新的日志在前）
      filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      // 计算分页
      const total = filteredLogs.length;
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedLogs = filteredLogs.slice(startIndex, endIndex);
      
      return {
        logs: paginatedLogs,
        total,
        page,
        pageSize
      };
    } catch (error) {
      console.error('Failed to get audit logs:', error);
      return { logs: [], total: 0, page: filter.page || 1, pageSize: filter.pageSize || 20 };
    }
  }
}

module.exports = AuditService;