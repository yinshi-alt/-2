// 测试告警机制的脚本
const http = require('http');

// 模拟高CPU使用率
function highCpuUsage(duration) {
  const endTime = Date.now() + duration;
  while (Date.now() < endTime) {
    // 空循环，消耗CPU
  }
}

// 模拟高内存使用率
function highMemoryUsage(sizeInMB) {
  const sizeInBytes = sizeInMB * 1024 * 1024;
  const buffer = Buffer.alloc(sizeInBytes, 'X');
  console.log(`Allocated ${sizeInMB}MB memory`);
  return buffer;
}

// 测试监控接口
function testMonitoring() {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/monitoring/system',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      const result = JSON.parse(data);
      console.log('监控数据:');
      console.log(`内存使用率: ${result.memory.usage}`);
      console.log(`CPU核心数: ${result.cpu.count}`);
      console.log(`CPU平均使用率: ${result.cpu.usage.map(cpu => cpu.usage).reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / result.cpu.count}%`);
      console.log(`系统负载: ${result.cpu.loadavg[0]}`);
      if (result.alerts.length > 0) {
        console.log('告警信息:');
        result.alerts.forEach(alert => {
          console.log(`- ${alert.type}: ${alert.message}`);
        });
      } else {
        console.log('没有告警信息');
      }
    });
  });

  req.on('error', (error) => {
    console.error('请求错误:', error);
  });

  req.end();
}

// 运行测试
console.log('开始测试告警机制...');

// 先获取当前状态
console.log('\n1. 当前系统状态:');
testMonitoring();

// 模拟高CPU使用率
setTimeout(() => {
  console.log('\n2. 模拟5秒高CPU使用率...');
  highCpuUsage(5000);
  console.log('高CPU使用率模拟结束');
  testMonitoring();
}, 2000);

// 模拟高内存使用率
setTimeout(() => {
  console.log('\n3. 模拟高内存使用率...');
  const buffer = highMemoryUsage(1000); // 分配1000MB内存
  testMonitoring();
  
  // 释放内存
  setTimeout(() => {
    console.log('\n4. 释放内存...');
    buffer.fill(0);
    testMonitoring();
  }, 2000);
}, 10000);

console.log('测试脚本已启动，请等待结果...');