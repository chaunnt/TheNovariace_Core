const moduleRegistry = [
  {
    moduleName: 'ZWorldUser',
    publicMcpAccess: true,
    mcpPublicErrorCodes: [require('../API/ZWorldUser/ZWorldUserConstants').ZWORLD_USER_NOT_REGISTERED_ERROR],
    routes: require('../API/ZWorldUser/route'),
    handlers: require('../API/ZWorldUser/route/ZWorldUserRoute'),
  },
  {
    moduleName: 'ZWorldMeta',
    routes: require('../API/ZWorldMeta/route'),
    handlers: require('../API/ZWorldMeta/route/ZWorldMetaRoute'),
  },
  {
    moduleName: 'GPTContentWriter',
    routes: require('../API/GPTContentWriter/route'),
    handlers: require('../API/GPTContentWriter/manager/GPTContentWriterManager'),
  },
  {
    moduleName: 'SampleModule',
    routes: require('../API/SampleModule/route'),
    handlers: require('../API/SampleModule/manager/SampleModuleManager'),
  },
  {
    moduleName: 'SampleModuleWithMCP',
    publicMcpAccess: true,
    mcpPublicErrorCodes: Object.values(require('../API/SampleModuleWithMCP/SampleModuleWithMCPConstants').SAMPLE_MCP_MODULE_ERROR),
    routes: require('../API/SampleModuleWithMCP/route'),
    ratelimit: require('../API/SampleModuleWithMCP/route/SampleModuleWithMCPRoute').ratelimit,
    handlers: require('../API/SampleModuleWithMCP/manager/SampleModuleWithMCPManager'),
  },
  {
    moduleName: 'WorldTaskInfo',
    publicMcpAccess: true,
    mcpPublicErrorCodes: Object.values(require('../API/ZWorldTaskInfo/ZWorldTaskInfoConstants').WORLD_TASK_ERROR).concat(
      require('../API/ZWorldUser/ZWorldUserConstants').ZWORLD_USER_NOT_REGISTERED_ERROR,
    ),
    routes: require('../API/ZWorldTaskInfo/route'),
    handlers: require('../API/ZWorldTaskInfo/manager/ZWorldTaskInfoManager'),
  },
  {
    moduleName: 'BaoHiemPhiNhanTho',
    publicMcpAccess: true,
    mcpPublicErrorCodes: Object.values(require('../API/BaoHiemPhiNhanTho/BaoHiemPhiNhanThoConstants').BAO_HIEM_PHI_NHAN_THO_ERROR).concat(
      require('../API/ZWorldUser/ZWorldUserConstants').ZWORLD_USER_NOT_REGISTERED_ERROR,
    ),
    routes: require('../API/BaoHiemPhiNhanTho/route'),
    handlers: require('../API/BaoHiemPhiNhanTho/manager/BaoHiemPhiNhanThoManager'),
  },
];

module.exports = moduleRegistry;
