const db = require('../config/database');
const operationLogService = require('./operationLogService');

/**
 * 用户反馈服务
 */
const feedbackService = {
  /**
   * 提交用户反馈
   */
  async submitFeedback(feedbackData) {
    try {
      const {
        userId,
        userRole,
        type,
        title,
        content,
        rating,
        contact,
        attachments,
        userAgent,
        ip
      } = feedbackData;

      // 生成反馈ID
      const feedbackId = `FB_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // 插入反馈数据
      const query = `
        INSERT INTO user_feedback (
          id, user_id, user_role, type, title, content, rating, 
          contact, attachments, user_agent, ip, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW(), NOW())
      `;
      
      await db.query(query, [
        feedbackId, userId, userRole, type, title, content, rating,
        contact, attachments ? JSON.stringify(attachments) : null, userAgent, ip
      ]);

      // 记录操作日志
      await operationLogService.log({
        userId,
        action: 'submit_feedback',
        module: 'feedback',
        details: `提交反馈: ${title}`,
        result: 'success'
      });

      // 如果有联系方式，创建跟进任务
      if (contact) {
        await this.createFollowUpTask(feedbackId, contact, type);
      }

      return {
        id: feedbackId,
        message: '反馈提交成功'
      };
    } catch (error) {
      console.error('提交反馈失败:', error);
      throw error;
    }
  },

  /**
   * 创建跟进任务
   */
  async createFollowUpTask(feedbackId, contact, type) {
    try {
      const taskId = `TASK_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const priority = type === 'complaint' ? 'high' : 'normal';
      
      const query = `
        INSERT INTO feedback_tasks (
          id, feedback_id, contact, priority, status, due_date, created_at
        ) VALUES (?, ?, ?, ?, 'pending', DATE_ADD(NOW(), INTERVAL 1 DAY), NOW())
      `;
      
      await db.query(query, [taskId, feedbackId, contact, priority]);
      
      return taskId;
    } catch (error) {
      console.error('创建跟进任务失败:', error);
      // 不抛出错误，避免影响反馈提交
    }
  },

  /**
   * 获取反馈列表
   */
  async getFeedbackList(options) {
    try {
      const { page, pageSize, type, status, startDate, endDate } = options;
      
      // 构建查询条件
      let whereClause = 'WHERE 1=1';
      const params = [];
      
      if (type) {
        whereClause += ' AND type = ?';
        params.push(type);
      }
      
      if (status) {
        whereClause += ' AND status = ?';
        params.push(status);
      }
      
      if (startDate) {
        whereClause += ' AND created_at >= ?';
        params.push(startDate);
      }
      
      if (endDate) {
        whereClause += ' AND created_at <= ?';
        params.push(endDate);
      }
      
      // 计算偏移量
      const offset = (page - 1) * pageSize;
      
      // 查询列表
      const query = `
        SELECT 
          id, user_id, user_role, type, title, content, rating,
          contact, status, created_at, updated_at,
          (SELECT COUNT(*) FROM feedback_replies WHERE feedback_id = user_feedback.id) as reply_count
        FROM user_feedback 
        ${whereClause}
        ORDER BY created_at DESC 
        LIMIT ? OFFSET ?
      `;
      
      const [rows] = await db.query(query, [...params, pageSize, offset]);
      
      // 查询总数
      const countQuery = `SELECT COUNT(*) as total FROM user_feedback ${whereClause}`;
      const [countResult] = await db.query(countQuery, params);
      const total = countResult[0].total;
      
      return {
        list: rows,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取反馈列表失败:', error);
      throw error;
    }
  },

  /**
   * 根据ID获取反馈详情
   */
  async getFeedbackById(id) {
    try {
      // 查询反馈详情
      const query = `
        SELECT * FROM user_feedback WHERE id = ?
      `;
      
      const [rows] = await db.query(query, [id]);
      if (rows.length === 0) {
        return null;
      }
      
      const feedback = rows[0];
      
      // 查询回复列表
      const replyQuery = `
        SELECT * FROM feedback_replies WHERE feedback_id = ? ORDER BY created_at ASC
      `;
      
      const [replyRows] = await db.query(replyQuery, [id]);
      
      feedback.replies = replyRows;
      
      // 查询任务信息
      const taskQuery = `
        SELECT * FROM feedback_tasks WHERE feedback_id = ? ORDER BY created_at DESC
      `;
      
      const [taskRows] = await db.query(taskQuery, [id]);
      feedback.tasks = taskRows;
      
      return feedback;
    } catch (error) {
      console.error('获取反馈详情失败:', error);
      throw error;
    }
  },

  /**
   * 回复反馈
   */
  async replyFeedback(feedbackId, content, adminId) {
    try {
      const replyId = `REP_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // 插入回复
      const query = `
        INSERT INTO feedback_replies (
          id, feedback_id, admin_id, content, created_at
        ) VALUES (?, ?, ?, ?, NOW())
      `;
      
      await db.query(query, [replyId, feedbackId, adminId, content]);
      
      // 更新反馈状态
      await this.updateFeedbackStatus(feedbackId, 'replied', adminId);
      
      // 记录操作日志
      await operationLogService.log({
        userId: adminId,
        action: 'reply_feedback',
        module: 'feedback',
        details: `回复反馈: ${feedbackId}`,
        result: 'success'
      });
      
      return {
        id: replyId,
        message: '回复成功'
      };
    } catch (error) {
      console.error('回复反馈失败:', error);
      throw error;
    }
  },

  /**
   * 更新反馈状态
   */
  async updateFeedbackStatus(feedbackId, status, adminId) {
    try {
      const query = `
        UPDATE user_feedback 
        SET status = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      const [result] = await db.query(query, [status, feedbackId]);
      
      if (result.affectedRows === 0) {
        throw new Error('反馈不存在');
      }
      
      // 记录操作日志
      await operationLogService.log({
        userId: adminId,
        action: 'update_feedback_status',
        module: 'feedback',
        details: `更新反馈状态: ${feedbackId} -> ${status}`,
        result: 'success'
      });
      
      return {
        message: '状态更新成功'
      };
    } catch (error) {
      console.error('更新反馈状态失败:', error);
      throw error;
    }
  },

  /**
   * 获取反馈统计数据
   */
  async getFeedbackStats(options) {
    try {
      const { startDate, endDate } = options;
      
      // 构建查询条件
      let whereClause = 'WHERE 1=1';
      const params = [];
      
      if (startDate) {
        whereClause += ' AND created_at >= ?';
        params.push(startDate);
      }
      
      if (endDate) {
        whereClause += ' AND created_at <= ?';
        params.push(endDate);
      }
      
      // 统计总数
      const totalQuery = `SELECT COUNT(*) as total FROM user_feedback ${whereClause}`;
      const [totalResult] = await db.query(totalQuery, params);
      const total = totalResult[0].total;
      
      // 按类型统计
      const typeQuery = `
        SELECT type, COUNT(*) as count 
        FROM user_feedback ${whereClause} 
        GROUP BY type
      `;
      const [typeResult] = await db.query(typeQuery, params);
      
      // 按状态统计
      const statusQuery = `
        SELECT status, COUNT(*) as count 
        FROM user_feedback ${whereClause} 
        GROUP BY status
      `;
      const [statusResult] = await db.query(statusQuery, params);
      
      // 平均评分
      const ratingQuery = `
        SELECT AVG(rating) as avg_rating 
        FROM user_feedback ${whereClause} AND rating IS NOT NULL
      `;
      const [ratingResult] = await db.query(ratingQuery, params);
      
      return {
        total,
        typeStats: typeResult,
        statusStats: statusResult,
        avgRating: ratingResult[0].avg_rating ? Number(ratingResult[0].avg_rating).toFixed(2) : 0
      };
    } catch (error) {
      console.error('获取反馈统计失败:', error);
      throw error;
    }
  }
};

module.exports = feedbackService;