const Joi = require('joi');

/**
 * Tạo middleware validate từ schema Joi (giống cấu trúc Hapi)
 * Hỗ trợ: payload, headers, query, params
 */
function createValidationMiddleware(validateSchema) {
  return (req, res, next) => {
    try {
      // 1. Payload (body)
      if (validateSchema.payload) {
        const { error, value } = validateSchema.payload.validate(req.body);
        if (error) {
          return res.status(400).json({ success: false, error: error.details[0].message });
        }
        req.body = value;
      }

      // 2. Headers
      if (validateSchema.headers) {
        const { error, value } = validateSchema.headers.validate(req.headers);
        if (error) {
          return res.status(400).json({ success: false, error: error.details[0].message });
        }
        req.headers = value;
      }

      // 3. Query
      if (validateSchema.query) {
        const { error, value } = validateSchema.query.validate(req.query);
        if (error) {
          return res.status(400).json({ success: false, error: error.details[0].message });
        }
        req.query = value;
      }

      // 4. Params
      if (validateSchema.params) {
        const { error, value } = validateSchema.params.validate(req.params);
        if (error) {
          return res.status(400).json({ success: false, error: error.details[0].message });
        }
        req.params = value;
      }

      next();
    } catch (err) {
      return res.status(500).json({ success: false, error: 'Validation middleware error: ' + err.message });
    }
  };
}

module.exports = { createValidationMiddleware };