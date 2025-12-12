const { chai, app } = require('./testConfig');

describe('数据同步接口测试', () => {
  let adminToken;
  
  // 在所有测试前登录获取令牌
  before((done) => {
    // 获取管理员令牌
    chai.request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' })
      .end((err, res) => {
        adminToken = res.body.token;
        done();
      });
  });
  // 测试获取同步状态接口
  describe('GET /api/sync/status', () => {
    it('管理员应该能够获取同步状态', (done) => {
      chai.request(app)
        .get('/api/sync/status')
        .set('Authorization', `Bearer ${adminToken}`)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('success').eql(true);
          res.body.data.should.have.property('lastSyncTime');
          res.body.data.should.have.property('nextSyncTime');
          done();
        });
    });
  });

  // 测试手动触发同步接口
  describe('POST /api/sync/trigger', () => {
    it('管理员应该能够手动触发同步', (done) => {
      chai.request(app)
        .post('/api/sync/trigger')
        .set('Authorization', `Bearer ${adminToken}`)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('success').eql(true);
          res.body.should.have.property('message').eql('数据同步已触发');
          done();
        });
    });
  });
});
