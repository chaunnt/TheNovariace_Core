const moduleRegistry = [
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
    moduleName: 'TaskBoard',
    routes: require('../API/TaskBoard/route'),
    ratelimit: require('../API/TaskBoard/route/TaskBoardRoute').ratelimit,
    handlers: require('../API/TaskBoard/manager/TaskBoardManager'),
  },
];

module.exports = moduleRegistry;
