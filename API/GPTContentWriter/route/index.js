const GPTContentWriterRoute = require('../route/GPTContentWriterRoute');

// --- Export mảng routes ---
// Tất cả function phải có chữ "RouteConfig" ở cuối cùng để dễ tìm kiếm
const routes = [
  { method: 'POST', path: '/robot/createPostContentForBaoDuong', config: GPTContentWriterRoute.createPostContentForBaoDuongRouteConfig },
  { method: 'POST', path: '/robot/createPostContentForSaladinXtra', config: GPTContentWriterRoute.createPostContentForSaladinXtraRouteConfig },
  { method: 'POST', path: '/robot/createPostContentForUpsaleBaoHiemTndsOto', config: GPTContentWriterRoute.createPostContentForUpsaleBaoHiemTndsOtoRouteConfig },
  { method: 'POST', path: '/robot/createPostContentForDailyBaoHiem', config: GPTContentWriterRoute.createPostContentForDailyBaoHiemRouteConfig },
  { method: 'POST', path: '/robot/createPostContentForDangKiem', config: GPTContentWriterRoute.createPostContentForDangKiemRouteConfig },
  { method: 'POST', path: '/robot/testConfig', config: GPTContentWriterRoute.testConfigRouteConfig },
];

module.exports = routes;