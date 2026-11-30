const { expect } = require('chai');
const GPTContentWriterFunctions_PostContent = require('../GPTContentWriterFunctions_PostContent');

describe('GPTContentWriterFunctions_PostContent - End-to-End với OpenAI', function () {
  // Tăng timeout chung cho toàn bộ test suite (có thể lên 60s)
  this.timeout(60000);

  // Dữ liệu trạm giả dùng chung
  const stationData = {
    stationCode: '6201S',
    stationsName: 'Trung tâm đăng kiểm 6201S',
    stationsAddress: '123 Nguyễn Văn Cừ, Quận 1, TP.HCM',
    stationsHotline: '0909123456',
    stationsBanner: 'banner.png',
    stationsEmail: 'info@6201s.com',
    stationArea: 'HCM',
  };

  it('Test createPostContentForDangKiem', async function () {
    console.log('\n=== Test createPostContentForDangKiem ===');
    const result = await GPTContentWriterFunctions_PostContent.createPostContentForDangKiem(stationData);
    console.log('Title:', result.title);
    console.log('Content:', result.content);
    console.log('==========================================\n');

    expect(result).to.be.an('object');
    expect(result.title).to.be.a('string');
    expect(result.content).to.be.a('string');
  });

  it('Test createPostContentForBaoDuong', async function () {
    console.log('\n=== Test createPostContentForBaoDuong ===');
    const result = await GPTContentWriterFunctions_PostContent.createPostContentForBaoDuong(stationData);
    console.log('Title:', result.title);
    console.log('Content:', result.content);
    console.log('==========================================\n');

    expect(result).to.be.an('object');
    expect(result.title).to.be.a('string');
    expect(result.content).to.be.a('string');
  });

  it('Test createPostContentForSaladinXtra', async function () {
    console.log('\n=== Test createPostContentForSaladinXtra ===');
    const result = await GPTContentWriterFunctions_PostContent.createPostContentForSaladinXtra(stationData);
    console.log('Title:', result.title);
    console.log('Content:', result.content);
    console.log('============================================\n');

    expect(result).to.be.an('object');
    expect(result.title).to.be.a('string');
    expect(result.content).to.be.a('string');
  });

  it('Test createPostContentForUpsaleBaoHiemTndsOto', async function () {
    console.log('\n=== Test createPostContentForUpsaleBaoHiemTndsOto ===');
    const result = await GPTContentWriterFunctions_PostContent.createPostContentForUpsaleBaoHiemTndsOto(stationData);
    console.log('Title:', result.title);
    console.log('Content:', result.content);
    console.log('======================================================\n');

    expect(result).to.be.an('object');
    expect(result.title).to.be.a('string');
    expect(result.content).to.be.a('string');
  });

  it('Test createPostContentForDailyBaoHiem', async function () {
    console.log('\n=== Test createPostContentForDailyBaoHiem ===');
    const result = await GPTContentWriterFunctions_PostContent.createPostContentForDailyBaoHiem(stationData);
    console.log('Title:', result.title);
    console.log('Content:', result.content);
    console.log('==============================================\n');

    expect(result).to.be.an('object');
    expect(result.title).to.be.a('string');
    expect(result.content).to.be.a('string');
  });
});