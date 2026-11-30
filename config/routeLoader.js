// routeLoader.js
const Joi = require('joi');
const middleware = require('./middleware');
const { buildModuleRoutePath } = require('./routePathBuilder');

/**
 * Đăng ký các route từ config Hapi-style vào Express Router.
 * @param {Router} router - Express router instance.
 * @param {Array} routes - Mảng các object { method, path, config }.
 * @param {Object} handlers - Object chứa các hàm xử lý, key là tên handler.
 * @param {String} moduleName - Tên module dùng để prefix đường dẫn API.
 */
function registerRoutes(router, routes, handlers, moduleName) {
  routes.forEach(route => {
    const { method, path, config } = route;
    const registeredPath = buildModuleRoutePath(moduleName, path);

    // Lấy handler từ config.handler hoặc suy ra từ path
    let handler;
    if (config.handler) {
      handler = handlers[config.handler];
    } else {
      // Dùng path làm key (bỏ dấu /)
      const key = path.replace(/^\//, '').replace(/\//g, '_');
      handler = handlers[key];
    }
    if (!handler) {
      throw new Error(`Handler not found for route ${method} ${path}`);
    }

    // Xây dựng middleware chain
    const middlewares = [];

    // 1. Middleware validation
    const validationMiddleware = (req, res, next) => {
      if (config.validate) {
        // Headers
        if (config.validate.headers) {
          const { error } = config.validate.headers.validate(req.headers, { allowUnknown: true });
          if (error) {
            return res.status(400).json({ success: false, error: error.details[0].message });
          }
        }
        // Payload (body)
        if (config.validate.payload) {
          const { error } = config.validate.payload.validate(req.body);
          if (error) {
            return res.status(400).json({ success: false, error: error.details[0].message });
          }
        }
        // Params
        if (config.validate.params) {
          const { error } = config.validate.params.validate(req.params);
          if (error) {
            return res.status(400).json({ success: false, error: error.details[0].message });
          }
        }
        // Query
        if (config.validate.query) {
          const { error } = config.validate.query.validate(req.query);
          if (error) {
            return res.status(400).json({ success: false, error: error.details[0].message });
          }
        }
      }
      next();
    };
    middlewares.push(validationMiddleware);

    // 2. Pre middlewares (từ config.pre)
    if (config.pre && Array.isArray(config.pre)) {
      config.pre.forEach(pre => {
        let middlewareFunc;
        let middlewareName = 'anonymous middleware';

        if (typeof pre === 'function') {
          middlewareFunc = pre;
          middlewareName = pre.name || middlewareName;
        } else if (pre && typeof pre === 'object' && pre.method) {
          if (typeof pre.method === 'function') {
            middlewareFunc = pre.method;
            middlewareName = pre.method.name || middlewareName;
          } else if (typeof pre.method === 'string') {
            middlewareFunc = middleware[pre.method];
            middlewareName = pre.method;
          }
        } else if (typeof pre === 'string') {
          middlewareFunc = middleware[pre];
          middlewareName = pre;
        } else {
          throw new Error(`Invalid pre middleware format for route ${method} ${path}`);
        }

        if (typeof middlewareFunc !== 'function') {
          throw new Error(`Middleware ${middlewareName} not found or invalid for route ${method} ${path}`);
        }

        middlewares.push(middlewareFunc);
      });
    }

    // 3. Handler cuối cùng
    middlewares.push(handler);

    // Đăng ký route với Express
    router[method.toLowerCase()](registeredPath, ...middlewares);
  });
}

module.exports = { registerRoutes };