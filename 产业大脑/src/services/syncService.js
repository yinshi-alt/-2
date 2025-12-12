const cron = require('node-cron');
const fabricService = require('./fabricService');
const cryptoService = require('../utils/cryptoService');

class SyncService {
  constructor() {
    this.isRunning = false;
    this.lastSyncTime = null;
    this.nextSyncTime = null;
    this.syncHistory = [];
    this.interval = process.env.SYNC_INTERVAL || 300; // 默认5分钟
    
    // 启动定时任务
    this.startCronJob();
  }

  // 启动定时任务
  startCronJob() {
    // 每5分钟执行一次同步
    const cronExpression = `*/${Math.floor(this.interval / 60)} * * * *`;
    
    cron.schedule(cronExpression, async () => {
      console.log('Cron job triggered data sync');
      await this.performSync();
    });
    
    console.log(`Data sync cron job started: ${cronExpression}`);
  }

  // 执行数据同步
  async performSync() {
    if (this.isRunning) {
      console.log('Sync is already running, skipping this iteration');
      return { success: false, message: 'Sync already in progress' };
    }

    this.isRunning = true;
    const startTime = new Date();
    
    try {
      // 1. 同步确权结果
      const rightsSyncResult = await this.syncRightsConfirmations();
      
      // 2. 同步融资进度
      const financingSyncResult = await this.syncFinancingStatus();
      
      // 3. 同步其他数据（如果需要）
      const otherSyncResult = await this.syncOtherData();
      
      const endTime = new Date();
      const duration = (endTime - startTime) / 1000;
      
      // 更新同步状态
      this.lastSyncTime = startTime;
      this.nextSyncTime = new Date(startTime.getTime() + this.interval * 1000);
      
      const syncRecord = {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: duration,
        success: true,
        data: {
          rightsConfirmations: rightsSyncResult,
          financingStatus: financingSyncResult,
          otherData: otherSyncResult
        }
      };
      
      this.syncHistory.push(syncRecord);
      
      // 只保留最近100条同步记录
      if (this.syncHistory.length > 100) {
        this.syncHistory.shift();
      }
      
      console.log(`Data sync completed in ${duration} seconds`);
      
      return syncRecord;
    } catch (error) {
      console.error('Data sync failed:', error);
      
      const endTime = new Date();
      const duration = (endTime - startTime) / 1000;
      
      const syncRecord = {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: duration,
        success: false,
        error: error.message
      };
      
      this.syncHistory.push(syncRecord);
      
      return syncRecord;
    } finally {
      this.isRunning = false;
    }
  }

  // 同步确权结果
  async syncRightsConfirmations() {
    try {
      // 假设我们有一个查询所有未同步确权记录的链码函数
      const newConfirmations = await fabricService.query('GetUnsyncedRightsConfirmations');
      
      // 加密数据
      const encryptedData = cryptoService.encrypt(JSON.stringify(newConfirmations));
      
      // 这里应该将加密后的数据发送到网站后台
      // 实际项目中会调用后台API或存储到数据库
      
      console.log(`Synced ${newConfirmations.length} rights confirmations`);
      
      // 标记已同步
      for (const confirmation of newConfirmations) {
        await fabricService.submitTransaction('MarkRightsConfirmationAsSynced', confirmation.id);
      }
      
      return {
        count: newConfirmations.length,
        encryptedData: encryptedData
      };
    } catch (error) {
      console.error('Failed to sync rights confirmations:', error);
      return {
        count: 0,
        error: error.message
      };
    }
  }

  // 同步融资进度
  async syncFinancingStatus() {
    try {
      // 假设我们有一个查询所有未同步融资状态的链码函数
      const newFinancingStatus = await fabricService.query('GetUnsyncedFinancingStatus');
      
      // 加密数据
      const encryptedData = cryptoService.encrypt(JSON.stringify(newFinancingStatus));
      
      // 这里应该将加密后的数据发送到网站后台
      // 实际项目中会调用后台API或存储到数据库
      
      console.log(`Synced ${newFinancingStatus.length} financing status records`);
      
      // 标记已同步
      for (const status of newFinancingStatus) {
        await fabricService.submitTransaction('MarkFinancingStatusAsSynced', status.id);
      }
      
      return {
        count: newFinancingStatus.length,
        encryptedData: encryptedData
      };
    } catch (error) {
      console.error('Failed to sync financing status:', error);
      return {
        count: 0,
        error: error.message
      };
    }
  }

  // 同步其他数据
  async syncOtherData() {
    // 这里可以添加其他需要同步的数据类型
    try {
      console.log('Syncing other data...');
      return { success: true, message: 'Other data sync completed' };
    } catch (error) {
      console.error('Failed to sync other data:', error);
      return { success: false, error: error.message };
    }
  }

  // 手动触发同步
  async triggerSync() {
    console.log('Manual sync triggered');
    return await this.performSync();
  }

  // 获取同步状态
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastSyncTime: this.lastSyncTime ? this.lastSyncTime.toISOString() : null,
      nextSyncTime: this.nextSyncTime ? this.nextSyncTime.toISOString() : null,
      interval: this.interval,
      syncHistory: this.syncHistory.slice(-10) // 返回最近10条记录
    };
  }

  // 停止同步服务
  stop() {
    this.isRunning = false;
    console.log('Data sync service stopped');
  }
}

// 导出单例实例
module.exports = new SyncService();