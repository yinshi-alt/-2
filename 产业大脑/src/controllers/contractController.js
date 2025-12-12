const fabricService = require('../services/fabricService');
const cryptoService = require('../utils/cryptoService');

const contractController = {
  // 银行端触发确权合约
  async confirmRights(req, res, next) {
    try {
      const { orderId, bankId, confirmData } = req.body;
      
      // 验证请求参数
      if (!orderId || !bankId || !confirmData) {
        return res.status(400).json({
          success: false,
          message: 'Missing required parameters: orderId, bankId, confirmData'
        });
      }
      
      // 加密确认数据
      const encryptedData = cryptoService.encrypt(JSON.stringify(confirmData));
      const dataHash = cryptoService.generateHash(encryptedData);
      
      // 生成签名
      const signature = cryptoService.sign(`${orderId}${bankId}${dataHash}`);
      
      // 提交交易到区块链
      const result = await fabricService.submitTransaction(
        'ConfirmRights',
        orderId,
        bankId,
        encryptedData,
        dataHash,
        signature,
        new Date().toISOString()
      );
      
      res.status(200).json({
        success: true,
        data: result,
        message: 'Rights confirmation submitted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // 企业端查询融资审核合约状态
  async getFinancingStatus(req, res, next) {
    try {
      const { id } = req.params;
      
      // 验证请求参数
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Missing required parameter: id'
        });
      }
      
      // 调用区块链查询
      const result = await fabricService.query('GetFinancingStatus', id);
      
      // 解密敏感数据（如果需要）
      if (result.encryptedData) {
        result.decryptedData = cryptoService.decrypt(result.encryptedData);
        delete result.encryptedData;
      }
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = contractController;