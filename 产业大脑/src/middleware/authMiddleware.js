const jwt = require('jsonwebtoken');

// 认证中间件
const authMiddleware = (req, res, next) => {
  try {
    // 获取Authorization头
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供有效的认证令牌'
      });
    }
    
    // 提取令牌
    const token = authHeader.split(' ')[1];
    
    // 验证令牌
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 将用户信息添加到请求对象
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
      level: decoded.level,
      permissions: decoded.permissions
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: '认证令牌已过期'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的认证令牌'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: '认证失败'
    });
  }
};

// 权限检查中间件
const permissionMiddleware = (requiredPermissions) => {
  return (req, res, next) => {
    try {
      // 检查用户是否具有所需权限
      const userPermissions = req.user.permissions;
      
      // 如果是数组，检查是否有任何一个权限匹配
      if (Array.isArray(requiredPermissions)) {
        const hasPermission = requiredPermissions.some(permission => 
          userPermissions.includes(permission)
        );
        
        if (!hasPermission) {
          return res.status(403).json({
            success: false,
            message: '没有执行此操作的权限'
          });
        }
      } else {
        // 如果是单个权限，直接检查
        if (!userPermissions.includes(requiredPermissions)) {
          return res.status(403).json({
            success: false,
            message: '没有执行此操作的权限'
          });
        }
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: '权限检查失败'
      });
    }
  };
};

// 权限级别检查中间件
const levelMiddleware = (requiredLevel) => {
  return (req, res, next) => {
    try {
      // 检查用户权限级别是否满足要求
      if (req.user.level < requiredLevel) {
        return res.status(403).json({
          success: false,
          message: '权限级别不足'
        });
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: '权限级别检查失败'
      });
    }
  };
};

module.exports = {
  authMiddleware,
  permissionMiddleware,
  levelMiddleware
};