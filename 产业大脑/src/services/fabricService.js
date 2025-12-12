const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

class FabricService {
  constructor() {
    this.gateway = null;
    this.network = null;
    this.contract = null;
    this.wallet = null;
  }

  // 初始化连接
  async initialize() {
    try {
      // 加载网络配置
      // 修复路径问题：移除配置中的./src前缀，因为__dirname已经是src/services目录
      const configPath = process.env.FABRIC_NETWORK_CONFIG.replace('./src/', './');
      const ccpPath = path.resolve(__dirname, configPath);
      const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

      // 创建钱包
      this.wallet = await Wallets.newFileSystemWallet('./wallet');
      
      // 检查用户是否存在
      const identityExists = await this.wallet.get(process.env.FABRIC_USER_NAME);
      if (!identityExists) {
        console.log(`An identity for the user "${process.env.FABRIC_USER_NAME}" does not exist in the wallet`);
        console.log('Please register and enroll the user before using the application');
        return;
      }

      // 创建网关并连接
      this.gateway = new Gateway();
      await this.gateway.connect(ccp, {
        wallet: this.wallet,
        identity: process.env.FABRIC_USER_NAME,
        discovery: {
          enabled: true,
          asLocalhost: true
        }
      });

      // 获取网络（通道）
      this.network = await this.gateway.getNetwork(process.env.FABRIC_CHANNEL_NAME);

      // 获取合约
      this.contract = this.network.getContract(process.env.FABRIC_CHAINCODE_NAME);

      console.log('Successfully connected to Hyperledger Fabric network');
    } catch (error) {
      console.error(`Failed to initialize Fabric service: ${error}`);
      throw error;
    }
  }

  // 查询链上数据
  async query(functionName, ...args) {
    try {
      if (!this.contract) {
        await this.initialize();
      }

      const result = await this.contract.evaluateTransaction(functionName, ...args);
      return JSON.parse(result.toString());
    } catch (error) {
      console.error(`Failed to query ${functionName}: ${error}`);
      throw error;
    }
  }

  // 提交交易
  async submitTransaction(functionName, ...args) {
    try {
      if (!this.contract) {
        await this.initialize();
      }

      const result = await this.contract.submitTransaction(functionName, ...args);
      return JSON.parse(result.toString());
    } catch (error) {
      console.error(`Failed to submit transaction ${functionName}: ${error}`);
      throw error;
    }
  }

  // 获取交易历史
  async getTransactionHistory(key) {
    try {
      return await this.query('GetTransactionHistory', key);
    } catch (error) {
      console.error(`Failed to get transaction history for ${key}: ${error}`);
      throw error;
    }
  }

  // 断开连接
  async disconnect() {
    try {
      if (this.gateway) {
        await this.gateway.disconnect();
        console.log('Disconnected from Hyperledger Fabric network');
      }
    } catch (error) {
      console.error(`Failed to disconnect from Fabric network: ${error}`);
      throw error;
    }
  }

  // 重置连接
  async reset() {
    await this.disconnect();
    this.gateway = null;
    this.network = null;
    this.contract = null;
    await this.initialize();
  }
}

// 导出单例实例
module.exports = new FabricService();