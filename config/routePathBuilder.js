const ROUTE_PATH_SEPARATOR = '/';
const ROUTE_PATH_EMPTY_VALUE = '';

function normalizeRoutePath(routePath) {
  const normalizedRoutePath =
    typeof routePath === 'string' ? routePath.trim() : ROUTE_PATH_EMPTY_VALUE;

  if (normalizedRoutePath === ROUTE_PATH_EMPTY_VALUE) {
    return ROUTE_PATH_SEPARATOR;
  }

  if (normalizedRoutePath.startsWith(ROUTE_PATH_SEPARATOR)) {
    return normalizedRoutePath;
  }

  return `${ROUTE_PATH_SEPARATOR}${normalizedRoutePath}`;
}

function normalizeModuleRouteName(moduleName) {
  const normalizedModuleName =
    typeof moduleName === 'string' ? moduleName.trim() : ROUTE_PATH_EMPTY_VALUE;

  return normalizedModuleName
    .replace(/^\/+/, ROUTE_PATH_EMPTY_VALUE)
    .replace(/\/+$/, ROUTE_PATH_EMPTY_VALUE);
}

function buildModuleRoutePath(moduleName, routePath) {
  const normalizedRoutePath = normalizeRoutePath(routePath);
  const normalizedModuleName = normalizeModuleRouteName(moduleName);

  if (normalizedModuleName === ROUTE_PATH_EMPTY_VALUE) {
    return normalizedRoutePath;
  }

  const moduleRoutePrefix = `${ROUTE_PATH_SEPARATOR}${normalizedModuleName}`;

  if (
    normalizedRoutePath === moduleRoutePrefix ||
    normalizedRoutePath.startsWith(`${moduleRoutePrefix}${ROUTE_PATH_SEPARATOR}`)
  ) {
    return normalizedRoutePath;
  }

  return `${moduleRoutePrefix}${normalizedRoutePath}`;
}

module.exports = {
  buildModuleRoutePath,
  normalizeRoutePath,
};
