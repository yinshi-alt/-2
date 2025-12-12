const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

class CryptoService {
  constructor() {
    this.privateKeyPath = process.env.PRIVATE_KEY_PATH;
    this.publicKeyPath = process.env.PUBLIC_KEY_PATH;
    
    // 检查密钥文件是否存在，如果不存在则生成
    this._ensureKeysExist();
    
    // 加载密钥
    this.privateKey = fs.readFileSync(this.privateKeyPath, 'utf8');
    this.publicKey = fs.readFileSync(this.publicKeyPath, 'utf8');
  }

  // 确保密钥文件存在
  _ensureKeysExist() {
    try {
      // 检查私钥文件
      if (!fs.existsSync(this.privateKeyPath)) {
        console.log('Private key not found, generating new key pair...');
        this._generateKeyPair();
      }
      
      // 检查公钥文件
      if (!fs.existsSync(this.publicKeyPath)) {
        console.log('Public key not found, generating new key pair...');
        this._generateKeyPair();
      }
    } catch (error) {
      console.error('Error checking/generating keys:', error);
      throw error;
    }
  }

  // 生成密钥对
  _generateKeyPair() {
    try {
      const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
          type: 'spki',
          format: 'pem'
        },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem',
          cipher: 'aes-256-cbc',
          passphrase: '' // 可以添加密码保护
        }
      });

      // 确保目录存在
      fs.mkdirSync(path.dirname(this.privateKeyPath), { recursive: true });
      fs.mkdirSync(path.dirname(this.publicKeyPath), { recursive: true });

      // 保存密钥
      fs.writeFileSync(this.privateKeyPath, privateKey);
      fs.writeFileSync(this.publicKeyPath, publicKey);

      console.log('Key pair generated successfully');
    } catch (error) {
      console.error('Error generating key pair:', error);
      throw error;
    }
  }

  // 加密数据
  encrypt(data) {
    try {
      const encryptedData = crypto.publicEncrypt(
        {
          key: this.publicKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256'
        },
        Buffer.from(data, 'utf8')
      );

      return encryptedData.toString('base64');
    } catch (error) {
      console.error('Error encrypting data:', error);
      throw error;
    }
  }

  // 解密数据
  decrypt(encryptedData) {
    try {
      const decryptedData = crypto.privateDecrypt(
        {
          key: this.privateKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256'
        },
        Buffer.from(encryptedData, 'base64')
      );

      return decryptedData.toString('utf8');
    } catch (error) {
      console.error('Error decrypting data:', error);
      throw error;
    }
  }

  // 生成数据哈希
  generateHash(data) {
    try {
      const hash = crypto.createHash('sha256');
      hash.update(data);
      return hash.digest('hex');
    } catch (error) {
      console.error('Error generating hash:', error);
      throw error;
    }
  }

  // 签名数据
  sign(data) {
    try {
      const sign = crypto.createSign('RSA-SHA256');
      sign.update(data);
      sign.end();
      
      const signature = sign.sign(this.privateKey, 'base64');
      return signature;
    } catch (error) {
      console.error('Error signing data:', error);
      throw error;
    }
  }

  // 验证签名
  verify(data, signature) {
    try {
      const verify = crypto.createVerify('RSA-SHA256');
      verify.update(data);
      verify.end();
      
      return verify.verify(this.publicKey, signature, 'base64');
    } catch (error) {
      console.error('Error verifying signature:', error);
      throw error;
    }
  }

  // 获取公钥
  getPublicKey() {
    return this.publicKey;
  }

  // 获取私钥（注意：仅在必要时使用）
  getPrivateKey() {
    return this.privateKey;
  }
}

// 导出单例实例
module.exports = new CryptoService();