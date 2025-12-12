const db = require('../config/database');
const blockchainService = require('./blockchainService');
const riskService = require('./riskService');
const crypto = require('crypto');

class FinancingService {
  // 提交融资申请
  async submitApplication(userId, applicationData) {
    try {
      const connection = await db.pool.getConnection();
      
      // 插入融资申请数据
      const [result] = await connection.execute(
        'INSERT INTO financing_applications (user_id, company_id, amount, purpose, term, status) VALUES (?, ?, ?, ?, ?, ?)',
        [
          userId,
          applicationData.company_id || null,
          applicationData.amount,
          applicationData.purpose,
          applicationData.term,
          '待核验'
        ]
      );
      
      const applicationId = result.insertId;
      
      // 记录系统日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [userId, '提交融资申请', '融资管理', `申请ID: ${applicationId}`]
      );
      
      connection.release();
      
      // 自动触发链上数据核验流程
      this.verifyOnBlockchain(applicationId);
      
      return {
        applicationId,
        message: '融资申请提交成功'
      };
    } catch (error) {
      throw new Error(`提交融资申请失败: ${error.message}`);
    }
  }
  
  // 链上数据核验
  async verifyOnBlockchain(applicationId) {
    try {
      const connection = await db.pool.getConnection();
      
      // 获取申请详情
      const [applications] = await connection.execute(
        'SELECT fa.*, u.company_reg_no FROM financing_applications fa JOIN users u ON fa.user_id = u.id WHERE fa.id = ?',
        [applicationId]
      );
      
      if (applications.length === 0) {
        connection.release();
        throw new Error('融资申请不存在');
      }
      
      const application = applications[0];
      
      // 更新状态为核验中
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['核验中', applicationId]
      );
      
      connection.release();
      
      // 调用区块链接口进行核验
      const blockchainResult = await blockchainService.verifyData({
        application_id: applicationId,
        company_reg_no: application.company_reg_no,
        amount: application.amount,
        purpose: application.purpose
      });
      
      // 更新链上数据映射
      await this.updateBlockchainMapping(applicationId, blockchainResult);
      
      // 如果核验通过，自动触发风控评分
      if (blockchainResult.success) {
        await connection.execute(
          'UPDATE financing_applications SET status = ? WHERE id = ?',
          ['待风控', applicationId]
        );
        
        // 触发风控评分流程
        this.performRiskAssessment(applicationId);
      } else {
        await connection.execute(
          'UPDATE financing_applications SET status = ? WHERE id = ?',
          ['已拒绝', applicationId]
        );
      }
      
    } catch (error) {
      console.error('链上数据核验失败:', error);
      
      // 更新状态为核验失败
      const connection = await db.pool.getConnection();
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['核验失败', applicationId]
      );
      connection.release();
    }
  }
  
  // 风险模型评分
  async performRiskAssessment(applicationId) {
    try {
      const connection = await db.pool.getConnection();
      
      // 更新状态为风控评估中
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['风控评估中', applicationId]
      );
      
      // 获取申请详情和用户信息
      const [applications] = await connection.execute(
        'SELECT fa.*, u.* FROM financing_applications fa JOIN users u ON fa.user_id = u.id WHERE fa.id = ?',
        [applicationId]
      );
      
      if (applications.length === 0) {
        connection.release();
        throw new Error('融资申请不存在');
      }
      
      const application = applications[0];
      
      // 调用风控模型接口进行评分
      const riskScore = await riskService.assessRisk({
        application_id: applicationId,
        company_reg_no: application.company_reg_no,
        amount: application.amount,
        term: application.term,
        company_type: application.company_type
      });
      
      // 更新风控评分
      await connection.execute(
        'UPDATE financing_applications SET status = ?, risk_score = ? WHERE id = ?',
        ['待审批', riskScore, applicationId]
      );
      
      connection.release();
      
    } catch (error) {
      console.error('风险评估失败:', error);
      
      // 更新状态为风控失败
      const connection = await db.pool.getConnection();
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['风控失败', applicationId]
      );
      connection.release();
    }
  }
  
  // 银行审核
  async approveApplication(adminId, applicationId, approvalStatus, notes) {
    try {
      const connection = await db.pool.getConnection();
      
      // 检查管理员权限（必须是银行用户）
      const [admins] = await connection.execute(
        'SELECT company_type FROM users WHERE id = ?',
        [adminId]
      );
      
      if (admins.length === 0 || admins[0].company_type !== '银行') {
        connection.release();
        throw new Error('无权限进行审批操作');
      }
      
      // 获取当前申请状态
      const [applications] = await connection.execute(
        'SELECT status FROM financing_applications WHERE id = ?',
        [applicationId]
      );
      
      if (applications.length === 0) {
        connection.release();
        throw new Error('融资申请不存在');
      }
      
      const currentStatus = applications[0].status;
      
      // 检查状态是否可以审批
      if (currentStatus !== '待审批') {
        connection.release();
        throw new Error('当前申请状态不允许审批');
      }
      
      // 更新审批状态
      let newStatus;
      if (approvalStatus === 'approve') {
        newStatus = '已审批';
      } else if (approvalStatus === 'reject') {
        newStatus = '已拒绝';
      } else {
        connection.release();
        throw new Error('无效的审批状态');
      }
      
      await connection.execute(
        'UPDATE financing_applications SET status = ?, bank_approval_notes = ? WHERE id = ?',
        [newStatus, notes, applicationId]
      );
      
      // 记录系统日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [adminId, '审批融资申请', '融资管理', `申请ID: ${applicationId}, 状态: ${newStatus}`]
      );
      
      connection.release();
      
      // 如果审批通过，自动触发放款流程
      if (newStatus === '已审批') {
        this.disburseFunds(adminId, applicationId);
      }
      
      return {
        message: `融资申请${newStatus}成功`
      };
    } catch (error) {
      throw new Error(`审批融资申请失败: ${error.message}`);
    }
  }
  
  // 放款操作
  async disburseFunds(adminId, applicationId) {
    try {
      const connection = await db.pool.getConnection();
      
      // 更新状态为放款中
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['放款中', applicationId]
      );
      
      // TODO: 这里可以添加实际的放款逻辑，比如调用银行支付接口
      
      // 模拟放款延迟
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 更新状态为已放款
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['已放款', applicationId]
      );
      
      // 记录系统日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [adminId, '放款操作', '融资管理', `申请ID: ${applicationId}`]
      );
      
      connection.release();
      
      console.log(`融资申请 ${applicationId} 放款成功`);
      
    } catch (error) {
      console.error('放款失败:', error);
      
      // 更新状态为放款失败
      const connection = await db.pool.getConnection();
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['放款失败', applicationId]
      );
      connection.release();
    }
  }
  
  // 更新链上数据映射
  async updateBlockchainMapping(applicationId, blockchainData) {
    try {
      const connection = await db.pool.getConnection();
      
      // 计算数据哈希
      const dataHash = crypto.createHash('sha256')
        .update(JSON.stringify(blockchainData))
        .digest('hex');
      
      // 插入链上数据映射
      await connection.execute(
        'INSERT INTO blockchain_data_mapping (application_id, blockchain_address, data_hash, data_type) VALUES (?, ?, ?, ?)',
        [
          applicationId,
          blockchainData.blockchain_address || '',
          dataHash,
          '融资申请核验'
        ]
      );
      
      connection.release();
      
    } catch (error) {
      console.error('更新链上数据映射失败:', error);
    }
  }
  
  // 获取融资申请详情
  async getApplicationById(applicationId, userId = null) {
    try {
      const connection = await db.pool.getConnection();
      
      let query = `
        SELECT fa.*, u.company_name, u.company_type, u.company_reg_no 
        FROM financing_applications fa 
        JOIN users u ON fa.user_id = u.id 
        WHERE fa.id = ?
      `;
      const params = [applicationId];
      
      // 如果是普通用户，只能查看自己的申请
      if (userId) {
        query += ' AND fa.user_id = ?';
        params.push(userId);
      }
      
      const [applications] = await connection.execute(query, params);
      
      if (applications.length === 0) {
        connection.release();
        throw new Error('融资申请不存在');
      }
      
      const application = applications[0];
      
      // 获取链上数据映射
      const [blockchainData] = await connection.execute(
        'SELECT * FROM blockchain_data_mapping WHERE application_id = ?',
        [applicationId]
      );
      
      connection.release();
      
      return {
        ...application,
        blockchain_data: blockchainData
      };
    } catch (error) {
      throw new Error(`获取融资申请详情失败: ${error.message}`);
    }
  }
  
  // 获取融资申请列表
  async getApplicationList(page = 1, limit = 10, filters = {}, userId = null) {
    try {
      const connection = await db.pool.getConnection();
      
      let query = `
        SELECT fa.*, u.company_name, u.company_type, u.username 
        FROM financing_applications fa 
        JOIN users u ON fa.user_id = u.id 
        WHERE 1=1
      `;
      const params = [];
      
      // 如果是普通用户，只能查看自己的申请
      if (userId) {
        query += ' AND fa.user_id = ?';
        params.push(userId);
      }
      
      // 应用过滤条件
      if (filters.status) {
        query += ' AND fa.status = ?';
        params.push(filters.status);
      }
      
      if (filters.company_type) {
        query += ' AND u.company_type = ?';
        params.push(filters.company_type);
      }
      
      if (filters.amount_min) {
        query += ' AND fa.amount >= ?';
        params.push(filters.amount_min);
      }
      
      if (filters.amount_max) {
        query += ' AND fa.amount <= ?';
        params.push(filters.amount_max);
      }
      
      if (filters.start_date) {
        query += ' AND fa.created_at >= ?';
        params.push(filters.start_date);
      }
      
      if (filters.end_date) {
        query += ' AND fa.created_at <= ?';
        params.push(filters.end_date);
      }
      
      // 排序
      query += ' ORDER BY fa.created_at DESC';
      
      // 分页
      const offset = (page - 1) * limit;
      query += ' LIMIT ? OFFSET ?';
      params.push(limit, offset);
      
      const [applications] = await connection.execute(query, params);
      
      // 获取总数
      let countQuery = `
        SELECT COUNT(*) as total 
        FROM financing_applications fa 
        JOIN users u ON fa.user_id = u.id 
        WHERE 1=1
      `;
      const countParams = [];
      
      if (userId) {
        countQuery += ' AND fa.user_id = ?';
        countParams.push(userId);
      }
      
      if (filters.status) {
        countQuery += ' AND fa.status = ?';
        countParams.push(filters.status);
      }
      
      if (filters.company_type) {
        countQuery += ' AND u.company_type = ?';
        countParams.push(filters.company_type);
      }
      
      if (filters.amount_min) {
        countQuery += ' AND fa.amount >= ?';
        countParams.push(filters.amount_min);
      }
      
      if (filters.amount_max) {
        countQuery += ' AND fa.amount <= ?';
        countParams.push(filters.amount_max);
      }
      
      if (filters.start_date) {
        countQuery += ' AND fa.created_at >= ?';
        countParams.push(filters.start_date);
      }
      
      if (filters.end_date) {
        countQuery += ' AND fa.created_at <= ?';
        countParams.push(filters.end_date);
      }
      
      const [countResult] = await connection.execute(countQuery, countParams);
      
      connection.release();
      
      return {
        applications,
        total: countResult[0].total,
        page,
        limit,
        totalPages: Math.ceil(countResult[0].total / limit)
      };
    } catch (error) {
      throw new Error(`获取融资申请列表失败: ${error.message}`);
    }
  }
  
  // 取消融资申请
  async cancelApplication(applicationId, userId) {
    try {
      const connection = await db.pool.getConnection();
      
      // 检查申请是否存在且属于当前用户
      const [applications] = await connection.execute(
        'SELECT * FROM financing_applications WHERE id = ? AND user_id = ?',
        [applicationId, userId]
      );
      
      if (applications.length === 0) {
        connection.release();
        throw new Error('融资申请不存在或无权限操作');
      }
      
      const application = applications[0];
      
      // 只有待核验、待风控状态的申请可以取消
      if (!['待核验', '待风控'].includes(application.status)) {
        connection.release();
        throw new Error('当前申请状态不允许取消');
      }
      
      // 更新状态为已取消
      await connection.execute(
        'UPDATE financing_applications SET status = ? WHERE id = ?',
        ['已取消', applicationId]
      );
      
      // 记录系统日志
      await connection.execute(
        'INSERT INTO system_logs (user_id, action, module, details) VALUES (?, ?, ?, ?)',
        [userId, '取消融资申请', '融资管理', `申请ID: ${applicationId}`]
      );
      
      connection.release();
      
      return {
        message: '融资申请取消成功'
      };
    } catch (error) {
      throw new Error(`取消融资申请失败: ${error.message}`);
    }
  }
}

module.exports = new FinancingService();