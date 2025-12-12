const feedbackService = require('../services/feedbackService');
const { validationResult } = require('express-validator');

/**
 * 用户反馈控制器
 */
const feedbackController = {
  /**
   * 提交用户反馈
   */
  async submitFeedback(req, res) {
    try {
      // 验证请求参数
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: '参数验证失败',
          errors: errors.array()
        });
      }

      const { type, title, content, rating, contact, attachments } = req.body;
      
      // 获取用户信息
      const userId = req.user?.id || 'anonymous';
      const userRole = req.user?.role || 'anonymous';
      
      // 提交反馈
      const result = await feedbackService.submitFeedback({
        userId,
        userRole,
        type,
        title,
        content,
        rating,
        contact,
        attachments,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });

      res.json({
        success: true,
        message: '反馈提交成功，我们将在24小时内回复您！',
        data: result
      });
    } catch (error) {
      console.error('提交反馈失败:', error);
      res.status(500).json({
        success: false,
        message: '反馈提交失败，请重试'
      });
    }
  },

  /**
   * 获取反馈列表
   */
  async getFeedbackList(req, res) {
    try {
      const { page = 1, pageSize = 10, type, status, startDate, endDate } = req.query;
      
      const result = await feedbackService.getFeedbackList({
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        type,
        status,
        startDate,
        endDate
      });

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('获取反馈列表失败:', error);
      res.status(500).json({
        success: false,
        message: '获取反馈列表失败'
      });
    }
  },

  /**
   * 获取反馈详情
   */
  async getFeedbackDetail(req, res) {
    try {
      const { id } = req.params;
      
      const feedback = await feedbackService.getFeedbackById(id);
      
      if (!feedback) {
        return res.status(404).json({
          success: false,
          message: '反馈不存在'
        });
      }

      res.json({
        success: true,
        data: feedback
      });
    } catch (error) {
      console.error('获取反馈详情失败:', error);
      res.status(500).json({
        success: false,
        message: '获取反馈详情失败'
      });
    }
  },

  /**
   * 处理反馈回复
   */
  async replyFeedback(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: '参数验证失败',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { content } = req.body;
      const adminId = req.user?.id;
      
      const result = await feedbackService.replyFeedback(id, content, adminId);

      res.json({
        success: true,
        message: '回复成功',
        data: result
      });
    } catch (error) {
      console.error('回复反馈失败:', error);
      res.status(500).json({
        success: false,
        message: '回复失败'
      });
    }
  },

  /**
   * 更新反馈状态
   */
  async updateFeedbackStatus(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: '参数验证失败',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { status } = req.body;
      const adminId = req.user?.id;
      
      const result = await feedbackService.updateFeedbackStatus(id, status, adminId);

      res.json({
        success: true,
        message: '状态更新成功',
        data: result
      });
    } catch (error) {
      console.error('更新反馈状态失败:', error);
      res.status(500).json({
        success: false,
        message: '更新状态失败'
      });
    }
  },

  /**
   * 获取反馈统计数据
   */
  async getFeedbackStats(req, res) {
    try {
      const { startDate, endDate } = req.query;
      
      const stats = await feedbackService.getFeedbackStats({
        startDate,
        endDate
      });

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('获取反馈统计失败:', error);
      res.status(500).json({
        success: false,
        message: '获取统计失败'
      });
    }
  }
};

module.exports = feedbackController;