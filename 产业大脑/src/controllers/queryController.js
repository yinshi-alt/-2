const fabricService = require('../services/fabricService');
const cryptoService = require('../utils/cryptoService');
const cacheService = require('../services/cacheService');

const queryController = {
  // 获取采购订单
  async getPurchaseOrder(req, res, next) {
    try {
      const { id } = req.params;
      
      // 先从缓存获取
      const cachedResult = cacheService.get('purchaseOrder', id);
      if (cachedResult) {
        return res.status(200).json({
          success: true,
          data: cachedResult,
          fromCache: true
        });
      }
      
      // 调用区块链查询
      const result = await fabricService.query('GetPurchaseOrder', id);
      
      // 解密敏感数据（如果需要）
      if (result.encryptedData) {
        result.decryptedData = cryptoService.decrypt(result.encryptedData);
        delete result.encryptedData;
      }
      
      // 存入缓存，设置过期时间为30分钟
      cacheService.set('purchaseOrder', id, result, 1800);
      
      res.status(200).json({
        success: true,
        data: result,
        fromCache: false
      });
    } catch (error) {
      next(error);
    }
  },

  // 获取物流凭证
  async getLogisticsVoucher(req, res, next) {
    try {
      const { id } = req.params;
      
      // 先从缓存获取
      const cachedResult = cacheService.get('logisticsVoucher', id);
      if (cachedResult) {
        return res.status(200).json({
          success: true,
          data: cachedResult,
          fromCache: true
        });
      }
      
      // 调用区块链查询
      const result = await fabricService.query('GetLogisticsVoucher', id);
      
      // 解密敏感数据（如果需要）
      if (result.encryptedData) {
        result.decryptedData = cryptoService.decrypt(result.encryptedData);
        delete result.encryptedData;
      }
      
      // 存入缓存，设置过期时间为30分钟
      cacheService.set('logisticsVoucher', id, result, 1800);
      
      res.status(200).json({
        success: true,
        data: result,
        fromCache: false
      });
    } catch (error) {
      next(error);
    }
  },

  // 获取发票
  async getInvoice(req, res, next) {
    try {
      const { id } = req.params;
      
      // 先从缓存获取
      const cachedResult = cacheService.get('invoice', id);
      if (cachedResult) {
        return res.status(200).json({
          success: true,
          data: cachedResult,
          fromCache: true
        });
      }
      
      // 调用区块链查询
      const result = await fabricService.query('GetInvoice', id);
      
      // 解密敏感数据（如果需要）
      if (result.encryptedData) {
        result.decryptedData = cryptoService.decrypt(result.encryptedData);
        delete result.encryptedData;
      }
      
      // 存入缓存，设置过期时间为30分钟
      cacheService.set('invoice', id, result, 1800);
      
      res.status(200).json({
        success: true,
        data: result,
        fromCache: false
      });
    } catch (error) {
      next(error);
    }
  },

  // 核验记录
  async verifyRecord(req, res, next) {
    try {
      const { type, id } = req.params;
      
      // 先从缓存获取
      const cacheTypeMap = {
        'purchase-order': 'purchaseOrder',
        'logistics-voucher': 'logisticsVoucher',
        'invoice': 'invoice'
      };
      
      const cacheType = cacheTypeMap[type.toLowerCase()];
      if (cacheType) {
        const cachedResult = cacheService.get(cacheType, id);
        if (cachedResult) {
          // 获取核验历史（不缓存，因为历史可能会变化）
          const transactionHistory = await fabricService.getTransactionHistory(`${type.toUpperCase()}-${id}`);
          
          return res.status(200).json({
            success: true,
            data: {
              record: cachedResult,
              verificationHistory: transactionHistory
            },
            fromCache: true
          });
        }
      }
      
      // 根据类型调用不同的查询函数
      let result;
      switch (type.toLowerCase()) {
        case 'purchase-order':
          result = await fabricService.query('GetPurchaseOrder', id);
          break;
        case 'logistics-voucher':
          result = await fabricService.query('GetLogisticsVoucher', id);
          break;
        case 'invoice':
          result = await fabricService.query('GetInvoice', id);
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid record type'
          });
      }
      
      // 验证记录是否存在
      if (!result || !result.id) {
        return res.status(404).json({
          success: false,
          message: 'Record not found on blockchain'
        });
      }
      
      // 解密敏感数据（如果需要）
      if (result.encryptedData) {
        result.decryptedData = cryptoService.decrypt(result.encryptedData);
        delete result.encryptedData;
      }
      
      // 存入缓存，设置过期时间为30分钟
      if (cacheType) {
        cacheService.set(cacheType, id, result, 1800);
      }
      
      // 获取核验历史
      const transactionHistory = await fabricService.getTransactionHistory(`${type.toUpperCase()}-${id}`);
      
      res.status(200).json({
        success: true,
        data: {
          record: result,
          verificationHistory: transactionHistory
        },
        fromCache: false
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = queryController;