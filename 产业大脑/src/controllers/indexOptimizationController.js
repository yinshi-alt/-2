const IndexOptimizationService = require('../services/indexOptimizationService');

/**
 * 索引优化控制器
 * 提供数据库索引优化功能
 */
class IndexOptimizationController {
  constructor() {
    this.indexService = new IndexOptimizationService();
  }

  /**
   * 创建所有优化索引
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  async createAllIndexes(req, res) {
    try {
      const results = await this.indexService.createAllIndexes();
      
      res.status(200).json({
        success: true,
        data: results,
        message: '索引创建完成'
      });
    } catch (error) {
      console.error('创建索引失败:', error);
      res.status(500).json({
        success: false,
        message: '创建索引失败',
        error: error.message
      });
    }
  }

  /**
   * 分析表索引
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  async analyzeTableIndexes(req, res) {
    try {
      const { tableName } = req.params;
      
      if (!tableName) {
        return res.status(400).json({
          success: false,
          message: '缺少表名参数'
        });
      }
      
      const analysis = await this.indexService.analyzeTableIndexes(tableName);
      
      res.status(200).json({
        success: true,
        data: analysis,
        message: '表索引分析完成'
      });
    } catch (error) {
      console.error('分析表索引失败:', error);
      res.status(500).json({
        success: false,
        message: '分析表索引失败',
        error: error.message
      });
    }
  }

  /**
   * 获取慢查询分析
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  async getSlowQueryAnalysis(req, res) {
    try {
      const { limit = 20 } = req.query;
      
      const analysis = await this.indexService.getSlowQueryAnalysis(parseInt(limit));
      
      res.status(200).json({
        success: true,
        data: analysis,
        message: '慢查询分析完成'
      });
    } catch (error) {
      console.error('获取慢查询分析失败:', error);
      res.status(500).json({
        success: false,
        message: '获取慢查询分析失败',
        error: error.message
      });
    }
  }

  /**
   * 生成优化报告
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  async generateOptimizationReport(req, res) {
    try {
      const report = await this.indexService.generateOptimizationReport();
      
      res.status(200).json({
        success: true,
        data: report,
        message: '优化报告生成完成'
      });
    } catch (error) {
      console.error('生成优化报告失败:', error);
      res.status(500).json({
        success: false,
        message: '生成优化报告失败',
        error: error.message
      });
    }
  }

  /**
   * 保存优化报告
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  async saveOptimizationReport(req, res) {
    try {
      const { filePath } = req.body;
      
      const savedPath = await this.indexService.saveOptimizationReport(filePath);
      
      res.status(200).json({
        success: true,
        data: { filePath: savedPath },
        message: '优化报告保存成功'
      });
    } catch (error) {
      console.error('保存优化报告失败:', error);
      res.status(500).json({
        success: false,
        message: '保存优化报告失败',
        error: error.message
      });
    }
  }
}

module.exports = new IndexOptimizationController();