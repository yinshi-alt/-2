const { chai, app } = require('./testConfig');
const fs = require('fs');
const path = require('path');

describe('文件上传接口测试', () => {
  let adminToken;
  
  // 在所有测试前登录获取令牌
  before((done) => {
    chai.request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' })
      .end((err, res) => {
        adminToken = res.body.token;
        done();
      });
  });
  // 测试上传采购订单接口
  describe('POST /api/upload/purchase-order', () => {
    it('管理员应该能够上传采购订单文件', (done) => {
      const filePath = path.join(__dirname, 'fixtures', 'test-purchase-order.pdf');
      
      chai.request(app)
        .post('/api/upload/purchase-order')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('file', fs.readFileSync(filePath), 'test-purchase-order.pdf')
        .field('orderId', 'PO-2025-001')
        .field('supplier', '测试供应商')
        .field('amount', '100000.00')
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('success').eql(true);
          res.body.should.have.property('message').eql('采购订单已成功上传并上链');
          res.body.data.should.have.property('fileHash');
          res.body.data.should.have.property('transactionId');
          done();
        });
    });
  });

  // 测试上传物流凭证接口
  describe('POST /api/upload/logistics-voucher', () => {
    it('管理员应该能够上传物流凭证文件', (done) => {
      const filePath = path.join(__dirname, 'fixtures', 'test-logistics-voucher.jpg');
      
      chai.request(app)
        .post('/api/upload/logistics-voucher')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('file', fs.readFileSync(filePath), 'test-logistics-voucher.jpg')
        .field('logisticsId', 'LOG-2025-001')
        .field('orderId', 'PO-2025-001')
        .field('carrier', '测试快递')
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('success').eql(true);
          res.body.should.have.property('message').eql('物流凭证已成功上传并上链');
          res.body.data.should.have.property('fileHash');
          done();
        });
    });
  });

  // 测试上传发票接口
  describe('POST /api/upload/invoice', () => {
    it('管理员应该能够上传发票文件', (done) => {
      const filePath = path.join(__dirname, 'fixtures', 'test-invoice.json');
      
      chai.request(app)
        .post('/api/upload/invoice')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('file', fs.readFileSync(filePath), 'test-invoice.json')
        .field('invoiceId', 'INV-2025-001')
        .field('orderId', 'PO-2025-001')
        .field('amount', '113000.00')
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('success').eql(true);
          res.body.should.have.property('message').eql('发票已成功上传并上链');
          res.body.data.should.have.property('fileHash');
          
          done();
        });
    });
  });
});
