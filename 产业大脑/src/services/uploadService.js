const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cryptoService = require('../utils/cryptoService');

// 确保上传目录存在
const uploadPath = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Multer 配置
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// 文件类型验证
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    'purchase-order': ['application/pdf'],
    'logistics-voucher': ['image/jpeg', 'image/png', 'image/gif'],
    'invoice': ['application/json', 'application/pdf', 'image/jpeg', 'image/png']
  };

  const fileType = req.url.split('/').pop();
  const allowedMimeTypes = allowedTypes[fileType] || [];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${fileType}. Allowed types: ${allowedMimeTypes.join(', ')}`), false);
  }
};

// 文件大小限制
const maxFileSize = process.env.MAX_FILE_SIZE || '10MB';

// 创建 Multer 实例
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseFileSize(maxFileSize)
  }
});

// 解析文件大小字符串为字节数
function parseFileSize(size) {
  const units = {
    'B': 1,
    'KB': 1024,
    'MB': 1024 * 1024,
    'GB': 1024 * 1024 * 1024
  };
  const match = size.match(/^(\d+)\s*(B|KB|MB|GB)?$/i);
  if (match) {
    const num = parseInt(match[1]);
    const unit = (match[2] || 'B').toUpperCase();
    return num * units[unit];
  }
  return 10 * 1024 * 1024; // 默认10MB
}

class UploadService {
  constructor() {}

  // 处理文件上传
  async processFile(file, fileType, user) {
    try {
      // 1. 读取文件内容
      const fileContent = fs.readFileSync(file.path);
      
      // 2. 生成文件哈希
      const fileHash = cryptoService.generateHash(fileContent);
      
      // 3. 准备文件元数据
      const metadata = {
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        uploader: user.username,
        uploadTime: new Date().toISOString(),
        fileType: fileType
      };
      
      // 4. 加密敏感元数据
      const encryptedMetadata = cryptoService.encrypt(JSON.stringify(metadata));
      
      // 5. 生成唯一ID
      const uniqueId = `${fileType}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      
      // 6. 根据文件类型调用不同的链码函数
      let result;

      // 由于我们没有实际的区块链环境，这里只是模拟
      // 在实际项目中，这里应该调用fabricService的相应方法
      console.log(`[Mock] Recording ${fileType} on blockchain: ${uniqueId}`);
      console.log(`[Mock] File hash: ${fileHash}`);
      
      result = {
        id: uniqueId,
        fileHash: fileHash,
        fileName: file.originalname,
        fileType: fileType,
        uploader: user.username,
        uploadTime: new Date().toISOString(),
        transactionId: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      };

      // 7. 返回处理结果
      return {
        fileId: uniqueId,
        fileName: file.originalname,
        fileType: fileType,
        fileHash: fileHash,
        transactionId: result.transactionId,
        storagePath: file.path,
        blockchainResult: result
      };
    } catch (error) {
      console.error('Error processing file:', error);
      throw error;
    }
  }

  // 获取上传中间件
  getUploadMiddleware() {
    return upload.single('file');
  }
}

// 导出单例实例
const uploadService = new UploadService();
module.exports = uploadService;
module.exports.uploadMiddleware = uploadService.getUploadMiddleware();