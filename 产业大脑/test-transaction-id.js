// 测试上传接口是否返回transactionId字段
const http = require('http');
const fs = require('fs');
const path = require('path');

// 创建一个简单的测试文件
const testFileContent = JSON.stringify({ test: 'data' });
const testFilePath = path.join(__dirname, 'test-invoice.json');
fs.writeFileSync(testFilePath, testFileContent);

// 先获取授权令牌
function login() {
  return new Promise((resolve, reject) => {
    const loginData = JSON.stringify({ username: 'enterprise', password: 'enterprise123' });
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(loginData)
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const result = JSON.parse(responseData);
          if (result.token) {
            console.log('✓ 登录成功，获取到令牌');
            resolve(result.token);
          } else {
            reject(new Error('登录失败，未返回令牌'));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(loginData);
    req.end();
  });
}

// 测试上传接口
function testUpload(token) {
  return new Promise((resolve, reject) => {
    // 准备测试数据
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    const formData = `--${boundary}\r\n` +
      'Content-Disposition: form-data; name="file"; filename="test-invoice.json"\r\n' +
      'Content-Type: application/json\r\n\r\n' +
      testFileContent + '\r\n' +
      `--${boundary}\r\n` +
      'Content-Disposition: form-data; name="metadata"\r\n\r\n' +
      JSON.stringify({ test: 'metadata' }) + '\r\n' +
      `--${boundary}--\r\n`;

    // 配置请求选项
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/upload/invoice',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(formData)
      }
    };

    // 发送请求
    const req = http.request(options, (res) => {
      console.log(`上传接口状态码: ${res.statusCode}`);
      
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(responseData);
          console.log('上传接口响应内容:');
          console.log(JSON.stringify(result, null, 2));
          
          // 检查是否包含transactionId字段
          if (result.data && result.data.transactionId) {
            console.log('✓ 测试通过: 上传接口返回了transactionId字段');
            console.log('transactionId:', result.data.transactionId);
            resolve(result.data.transactionId);
          } else {
            reject(new Error('测试失败: 上传接口未返回transactionId字段'));
          }
        } catch (error) {
          reject(new Error('测试失败: 无法解析响应内容'));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error('测试失败: 请求发送失败'));
    });

    // 发送请求数据
    req.write(formData);
    req.end();
  });
}

// 执行测试流程
async function runTest() {
  try {
    console.log('开始测试...');
    const token = await login();
    await testUpload(token);
    console.log('\n🎉 所有测试通过!');
    process.exit(0);
  } catch (error) {
    console.log('\n❌ 测试失败:', error.message);
    process.exit(1);
  } finally {
    // 清理测试文件
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  }
}

runTest();