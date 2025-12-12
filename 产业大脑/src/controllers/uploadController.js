const uploadService = require('../services/uploadService');

const uploadController = {
  // 上传采购订单
  async uploadPurchaseOrder(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }
      
      // 调用上传服务处理文件
      const result = await uploadService.processFile(
        req.file,
        'purchase-order',
        req.user // 获取当前用户信息
      );
      
      res.status(200).json({
        success: true,
        data: result,
        message: '采购订单已成功上传并上链'
      });
    } catch (error) {
      next(error);
    }
  },

  // 上传物流凭证
  async uploadLogisticsVoucher(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }
      
      // 调用上传服务处理文件
      const result = await uploadService.processFile(
        req.file,
        'logistics-voucher',
        req.user
      );
      
      res.status(200).json({
        success: true,
        data: result,
        message: '物流凭证已成功上传并上链'
      });
    } catch (error) {
      next(error);
    }
  },

  // 上传发票
  async uploadInvoice(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }
      
      // 调用上传服务处理文件
      const result = await uploadService.processFile(
        req.file,
        'invoice',
        req.user
      );
      
      res.status(200).json({
        success: true,
        data: result,
        message: '发票已成功上传并上链'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = uploadController;