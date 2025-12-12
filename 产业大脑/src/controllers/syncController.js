const syncService = require('../services/syncService');

const syncController = {
  // 获取同步状态
  async getSyncStatus(req, res, next) {
    try {
      const status = syncService.getStatus();
      
      res.status(200).json({
        success: true,
        data: status
      });
    } catch (error) {
      next(error);
    }
  },

  // 手动触发同步
  async triggerSync(req, res, next) {
    try {
      const result = await syncService.triggerSync();
      
      res.status(200).json({
        success: true,
        data: result,
        message: '数据同步已触发'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = syncController;