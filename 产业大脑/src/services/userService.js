const db = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class UserService {
  // 用户注册
  async register(userData) {
    try {
      const connection = await db.pool.getConnection();
      
      // 检查用户名、邮箱是否已存在
      const [existingUsers] = await connection.execute(
        'SELECT * FROM users WHERE username = ? OR email = ? OR company_reg_no = ?',
        [userData.username, userData.email, userData.company_reg_no]
      );
      
      if (existingUsers.length > 0) {
        connection.release();
        throw new Error('用户名、邮箱或企业注册号已存在');
      }
      
      // 密码加密
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // 根据企业类型获取角色ID
      const [roles] = await connection.execute(
        'SELECT id FROM roles WHERE role_name = ?',
        [userData.company_type]
      );
      
      if (roles.length === 0) {
        connection.release();
        throw new Error('无效的企业类型');
      }
      
      // 调用企业工商信息接口进行核验（模拟）
      const verificationResult = await this.verifyCompanyInfo(userData.company_reg_no, userData.company_name);
      
      // 插入用户数据
      const [result] = await connection.execute(
        'INSERT INTO users (username, password, email, phone, company_name, company_type, company_reg_no, status, role_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          userData.username,
          hashedPassword,
          userData.email,
          userData.phone,
          userData.company_name,
          userData.company_type,
          userData.company_reg_no,
          verificationResult.success ? '已通过' : '待核验',
          roles[0].id
        ]
      );
      
      // 记录系统日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details, ip_address) VALUES (?, ?, ?, ?, ?)',
        [result.insertId, '用户注册', '用户管理', JSON.stringify(userData), userData.ip_address]
      );
      
      connection.release();
      
      return {
        id: result.insertId,
        username: userData.username,
        email: userData.email,
        company_name: userData.company_name,
        company_type: userData.company_type,
        status: verificationResult.success ? '已通过' : '待核验'
      };
    } catch (error) {
      throw new Error(`注册失败: ${error.message}`);
    }
  }
  
  // 企业工商信息核验（模拟接口调用）
  async verifyCompanyInfo(regNo, companyName) {
    try {
      // 模拟调用外部工商信息接口
      // 实际项目中应替换为真实的API调用
      console.log(`调用工商信息接口核验: ${companyName} (${regNo})`);
      
      // 模拟核验成功（实际项目中应根据API返回结果判断）
      return {
        success: true,
        company_info: {
          reg_no: regNo,
          company_name: companyName,
          legal_person: '张三',
          establish_date: '2010-01-01',
          status: '存续'
        }
      };
    } catch (error) {
      console.error('工商信息核验失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  // 用户登录
  async login(credentials) {
    try {
      const connection = await db.pool.getConnection();
      
      // 查找用户
      const [users] = await connection.execute(
        'SELECT u.*, r.role_name, r.permissions, r.level FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ?',
        [credentials.username]
      );
      
      if (users.length === 0) {
        connection.release();
        throw new Error('用户名或密码错误');
      }
      
      const user = users[0];
      
      // 检查用户状态
      if (user.status !== '已通过') {
        connection.release();
        throw new Error('账号未通过核验或已被拒绝');
      }
      
      // 验证密码
      const passwordMatch = await bcrypt.compare(credentials.password, user.password);
      
      if (!passwordMatch) {
        connection.release();
        throw new Error('用户名或密码错误');
      }
      
      // 生成JWT令牌
      const token = jwt.sign(
        {
          id: user.id,
          username: user.username,
          role: user.role_name,
          level: user.level,
          permissions: JSON.parse(user.permissions)
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
      );
      
      // 记录登录日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details, ip_address) VALUES (?, ?, ?, ?, ?)',
        [user.id, '用户登录', '用户管理', `登录成功，IP: ${credentials.ip_address}`, credentials.ip_address]
      );
      
      connection.release();
      
      return {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          company_name: user.company_name,
          company_type: user.company_type,
          role: user.role_name,
          permissions: JSON.parse(user.permissions),
          level: user.level
        }
      };
    } catch (error) {
      throw new Error(`登录失败: ${error.message}`);
    }
  }
  
  // 获取用户信息
  async getUserById(userId) {
    try {
      const connection = await db.pool.getConnection();
      
      const [users] = await connection.execute(
        'SELECT u.*, r.role_name, r.permissions, r.level FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?',
        [userId]
      );
      
      connection.release();
      
      if (users.length === 0) {
        throw new Error('用户不存在');
      }
      
      const user = users[0];
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        company_name: user.company_name,
        company_type: user.company_type,
        company_reg_no: user.company_reg_no,
        status: user.status,
        role: user.role_name,
        permissions: JSON.parse(user.permissions),
        level: user.level,
        created_at: user.created_at,
        updated_at: user.updated_at
      };
    } catch (error) {
      throw new Error(`获取用户信息失败: ${error.message}`);
    }
  }
  
  // 更新用户信息
  async updateUser(userId, userData) {
    try {
      const connection = await db.pool.getConnection();
      
      // 构建更新字段
      const updateFields = [];
      const updateValues = [];
      
      if (userData.email) updateFields.push('email = ?'), updateValues.push(userData.email);
      if (userData.phone) updateFields.push('phone = ?'), updateValues.push(userData.phone);
      if (userData.company_name) updateFields.push('company_name = ?'), updateValues.push(userData.company_name);
      
      if (updateFields.length === 0) {
        connection.release();
        throw new Error('没有需要更新的字段');
      }
      
      updateValues.push(userId);
      
      await connection.execute(
        `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
        updateValues
      );
      
      // 记录日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [userId, '更新用户信息', '用户管理', JSON.stringify(userData)]
      );
      
      connection.release();
      
      return await this.getUserById(userId);
    } catch (error) {
      throw new Error(`更新用户信息失败: ${error.message}`);
    }
  }
  
  // 更改密码
  async changePassword(userId, passwordData) {
    try {
      const connection = await db.pool.getConnection();
      
      // 验证旧密码
      const [users] = await connection.execute(
        'SELECT password FROM users WHERE id = ?',
        [userId]
      );
      
      if (users.length === 0) {
        connection.release();
        throw new Error('用户不存在');
      }
      
      const passwordMatch = await bcrypt.compare(passwordData.oldPassword, users[0].password);
      
      if (!passwordMatch) {
        connection.release();
        throw new Error('旧密码错误');
      }
      
      // 加密新密码
      const hashedPassword = await bcrypt.hash(passwordData.newPassword, 10);
      
      // 更新密码
      await connection.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, userId]
      );
      
      // 记录日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [userId, '更改密码', '用户管理', '密码更新成功']
      );
      
      connection.release();
      
      return { message: '密码更新成功' };
    } catch (error) {
      throw new Error(`更改密码失败: ${error.message}`);
    }
  }
  
  // 权限分配（仅高权限用户可操作）
  async assignPermission(adminId, targetUserId, newRoleId) {
    try {
      const connection = await db.pool.getConnection();
      
      // 检查管理员权限
      const [admins] = await connection.execute(
        'SELECT level FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?',
        [adminId]
      );
      
      if (admins.length === 0) {
        connection.release();
        throw new Error('管理员不存在');
      }
      
      const adminLevel = admins[0].level;
      
      // 核心企业(3)和物流/税务机构(4)可以分配权限
      if (adminLevel !== 3 && adminLevel !== 4) {
        connection.release();
        throw new Error('无权限分配角色');
      }
      
      // 检查目标用户是否存在
      const [targetUsers] = await connection.execute(
        'SELECT * FROM users WHERE id = ?',
        [targetUserId]
      );
      
      if (targetUsers.length === 0) {
        connection.release();
        throw new Error('目标用户不存在');
      }
      
      // 检查新角色是否存在
      const [roles] = await connection.execute(
        'SELECT * FROM roles WHERE id = ?',
        [newRoleId]
      );
      
      if (roles.length === 0) {
        connection.release();
        throw new Error('无效的角色ID');
      }
      
      // 更新用户角色
      await connection.execute(
        'UPDATE users SET role_id = ? WHERE id = ?',
        [newRoleId, targetUserId]
      );
      
      // 记录日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [adminId, '分配权限', '用户管理', `将用户 ${targetUserId} 分配到角色 ${newRoleId}`]
      );
      
      connection.release();
      
      return { message: '权限分配成功' };
    } catch (error) {
      throw new Error(`权限分配失败: ${error.message}`);
    }
  }
  
  // 身份核验（管理员操作）
  async verifyUser(adminId, userId, status, notes) {
    try {
      const connection = await db.pool.getConnection();
      
      // 检查管理员权限
      const [admins] = await connection.execute(
        'SELECT level FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?',
        [adminId]
      );
      
      if (admins.length === 0) {
        connection.release();
        throw new Error('管理员不存在');
      }
      
      const adminLevel = admins[0].level;
      
      // 银行(2)、核心企业(3)和物流/税务机构(4)可以进行核验
      if (adminLevel < 2) {
        connection.release();
        throw new Error('无权限进行身份核验');
      }
      
      // 检查用户是否存在
      const [users] = await connection.execute(
        'SELECT * FROM users WHERE id = ?',
        [userId]
      );
      
      if (users.length === 0) {
        connection.release();
        throw new Error('用户不存在');
      }
      
      // 更新用户状态
      await connection.execute(
        'UPDATE users SET status = ? WHERE id = ?',
        [status, userId]
      );
      
      // 记录日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [adminId, '身份核验', '用户管理', `用户 ${userId} 状态更新为 ${status}${notes ? `，备注：${notes}` : ''}`]
      );
      
      connection.release();
      
      return { message: '身份核验完成' };
    } catch (error) {
      throw new Error(`身份核验失败: ${error.message}`);
    }
  }
  
  // 获取用户列表（分页）
  async getUserList(page = 1, limit = 10, filters = {}) {
    try {
      const connection = await db.pool.getConnection();
      
      let query = 'SELECT u.*, r.role_name, r.permissions, r.level FROM users u JOIN roles r ON u.role_id = r.id WHERE 1=1';
      const params = [];
      
      // 应用过滤条件
      if (filters.company_type) {
        query += ' AND u.company_type = ?';
        params.push(filters.company_type);
      }
      
      if (filters.status) {
        query += ' AND u.status = ?';
        params.push(filters.status);
      }
      
      if (filters.keyword) {
        query += ' AND (u.username LIKE ? OR u.email LIKE ? OR u.company_name LIKE ?)';
        params.push(`%${filters.keyword}%`, `%${filters.keyword}%`, `%${filters.keyword}%`);
      }
      
      // 分页
      const offset = (page - 1) * limit;
      query += ' LIMIT ? OFFSET ?';
      params.push(limit, offset);
      
      const [users] = await connection.execute(query, params);
      
      // 获取总数
      let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
      const countParams = [];
      
      if (filters.company_type) {
        countQuery += ' AND company_type = ?';
        countParams.push(filters.company_type);
      }
      
      if (filters.status) {
        countQuery += ' AND status = ?';
        countParams.push(filters.status);
      }
      
      if (filters.keyword) {
        countQuery += ' AND (username LIKE ? OR email LIKE ? OR company_name LIKE ?)';
        countParams.push(`%${filters.keyword}%`, `%${filters.keyword}%`, `%${filters.keyword}%`);
      }
      
      const [countResult] = await connection.execute(countQuery, countParams);
      
      connection.release();
      
      // 处理权限数据
      const processedUsers = users.map(user => ({
        ...user,
        permissions: JSON.parse(user.permissions)
      }));
      
      return {
        users: processedUsers,
        total: countResult[0].total,
        page,
        limit,
        totalPages: Math.ceil(countResult[0].total / limit)
      };
    } catch (error) {
      throw new Error(`获取用户列表失败: ${error.message}`);
    }
  }
}

module.exports = new UserService();