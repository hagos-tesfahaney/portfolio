const ApiError = require('../utils/ApiError');

/**
 * Validates req.body, req.params, and/or req.query using a Zod schema object.
 * Example: validate({ body: createProjectSchema, params: idParamSchema })
 */
function validate(schemas = {}) {
  return (req, _res, next) => {
    const errors = [];

    for (const target of ['params', 'query', 'body']) {
      const schema = schemas[target];
      if (!schema) continue;

      const result = schema.safeParse(req[target]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            location: target,
            field: issue.path.join('.') || target,
            message: issue.message,
          });
        }
      } else {
        req[target] = result.data;
      }
    }

    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }

    return next();
  };
}

module.exports = validate;
