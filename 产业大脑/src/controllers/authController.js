const jwt = require('jsonwebtoken');

// 模拟用户数据（实际项目中应从数据库获取）
const users = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin' },
  { id: 2, username: 'bank', password: 'bank123', role: 'bank' },
  { id: 3, username: 'enterprise', password: 'enterprise123', role: 'enterprise' }
];

const authController = {
  // 用户登录
  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      
      // 验证用户
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      
      // 生成JWT token
      const token = jwt.sign(
        { userId: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );
      
      // 生成刷新token
      const refreshToken = jwt.sign(
        { userId: user.id, username: user.username, role: user.role },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN }
      );
      
      res.status(200).json({ 
        success: true, 
        token, 
        refreshToken, 
        user: { id: user.id, username: user.username, role: user.role } 
      });
    } catch (error) {
      next(error);
    }
  },
  
  // 用户登出
  async logout(req, res, next) {
    try {
      // 实际项目中可以实现token黑名单机制
      res.status(200).json({ success: true, message: '登出成功' });
    } catch (error) {
      next(error);
    }
  },
  
  // 刷新token
  async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(401).json({ success: false, message: 'Refresh token required' });
      }
      
      // 验证刷新token
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
      
      // 生成新token
      const newToken = jwt.sign(
        { userId: decoded.userId, username: decoded.username, role: decoded.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );
      
      res.status(200).json({ success: true, token: newToken });
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, message: 'Invalid refresh token' });
      } else if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Refresh token expired' });
      }
      next(error);
    }
  }
};

module.exports = authController;