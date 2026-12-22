const { pool } = require('../config/db');

// Allowed texture/skin finishes supported by OnyxView
const ALLOWED_TEXTURES = [
  'Natural Oak',
  'Walnut Wood',
  'White Matte',
  'Black Matte',
  'Grey Fabric',
  'Beige Fabric',
];

const MAX_DIMENSION_MM = 10000;

/**
 * Helper to validate a route/body ID is a positive integer.
 * Returns the parsed integer or null if invalid.
 */
function parsePositiveInt(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }

  return num;
}

/**
 * Helper to validate dimension inputs (positive integer in mm).
 */
function validateDimensions({ length, width, height }) {
  const errors = {};
  const parsed = {};

  const fields = [
    { key: 'length', value: length },
    { key: 'width', value: width },
    { key: 'height', value: height },
  ];

  for (const field of fields) {
    const raw = field.value;
    if (raw === undefined || raw === null || raw === '') {
      errors[field.key] = `${field.key.charAt(0).toUpperCase() + field.key.slice(1)} is required.`;
      continue;
    }

    const num = Number(raw);
    if (!Number.isFinite(num) || !Number.isInteger(num) || num <= 0) {
      errors[field.key] = `${field.key.charAt(0).toUpperCase() + field.key.slice(1)} must be a positive whole number (in mm).`;
      continue;
    }

    if (num > MAX_DIMENSION_MM) {
      errors[field.key] = `${field.key.charAt(0).toUpperCase() + field.key.slice(1)} must not exceed ${MAX_DIMENSION_MM} mm.`;
      continue;
    }

    parsed[field.key] = num;
  }

  return { errors, parsed };
}

/**
 * GET /api/health
 * Checks server and MySQL database availability.
 */
async function checkHealth(req, res, next) {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      success: true,
      message: 'API and MySQL database are healthy.',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/furniture
 * Retrieves all furniture items from the database.
 */
async function getAllFurniture(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, length, width, height FROM furniture ORDER BY id ASC'
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/furniture/:id
 * Retrieves a single furniture product by its ID.
 */
async function getFurnitureById(req, res, next) {
  try {
    const furnitureId = parsePositiveInt(req.params.id);

    if (!furnitureId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid furniture ID. Please provide a positive integer.',
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, length, width, height FROM furniture WHERE id = ?',
      [furnitureId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Furniture product with ID ${furnitureId} was not found.`,
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/configurations
 * Retrieves all saved furniture configurations joined with product names.
 */
async function getAllConfigurations(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT
        c.id,
        c.furniture_id AS furnitureId,
        f.name AS furnitureName,
        c.length,
        c.width,
        c.height,
        c.texture,
        c.updated_at AS updatedAt,
        f.length AS defaultLength,
        f.width AS defaultWidth,
        f.height AS defaultHeight
      FROM configurations c
      INNER JOIN furniture f ON f.id = c.furniture_id
      ORDER BY c.updated_at DESC
    `);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/configurations/:furnitureId
 * Retrieves the latest saved configuration for a given furniture product.
 * Returns data: null (HTTP 200) if the furniture exists but has no saved configuration yet.
 */
async function getConfigurationByFurnitureId(req, res, next) {
  try {
    const furnitureId = parsePositiveInt(req.params.furnitureId);

    if (!furnitureId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid furniture ID. Please provide a positive integer.',
      });
    }

    // Confirm the referenced furniture record exists
    const [furnitureRows] = await pool.execute(
      'SELECT id FROM furniture WHERE id = ?',
      [furnitureId]
    );

    if (furnitureRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Furniture product with ID ${furnitureId} was not found.`,
      });
    }

    const [configRows] = await pool.execute(
      `SELECT
        id,
        furniture_id AS furnitureId,
        length,
        width,
        height,
        texture,
        updated_at AS updatedAt
      FROM configurations
      WHERE furniture_id = ?`,
      [furnitureId]
    );

    if (configRows.length === 0) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No saved configuration found for this furniture item.',
      });
    }

    res.status(200).json({
      success: true,
      data: configRows[0],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/configurations
 * Saves a new configuration or updates the existing one for a furniture item.
 * Uses UNIQUE constraint on furniture_id with INSERT ... ON DUPLICATE KEY UPDATE.
 */
async function saveConfiguration(req, res, next) {
  try {
    const { furnitureId, length, width, height, texture } = req.body || {};

    const parsedFurnitureId = parsePositiveInt(furnitureId);
    if (!parsedFurnitureId) {
      return res.status(400).json({
        success: false,
        message: 'A valid positive integer furnitureId is required.',
      });
    }

    const { errors: dimensionErrors, parsed } = validateDimensions({
      length,
      width,
      height,
    });

    if (Object.keys(dimensionErrors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid dimension values provided.',
        errors: dimensionErrors,
      });
    }

    const normalizedTexture = typeof texture === 'string' ? texture.trim() : '';
    if (!normalizedTexture || !ALLOWED_TEXTURES.includes(normalizedTexture)) {
      return res.status(400).json({
        success: false,
        message: `Please select a valid texture: ${ALLOWED_TEXTURES.join(', ')}.`,
      });
    }

    // Verify that the furniture product exists before saving
    const [furnitureRows] = await pool.execute(
      'SELECT id, name FROM furniture WHERE id = ?',
      [parsedFurnitureId]
    );

    if (furnitureRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Furniture product with ID ${parsedFurnitureId} was not found.`,
      });
    }

    // Insert a new configuration or update the existing row for this furniture_id
    const [result] = await pool.execute(
      `INSERT INTO configurations (furniture_id, length, width, height, texture)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         length = VALUES(length),
         width = VALUES(width),
         height = VALUES(height),
         texture = VALUES(texture),
         updated_at = CURRENT_TIMESTAMP`,
      [parsedFurnitureId, parsed.length, parsed.width, parsed.height, normalizedTexture]
    );

    // Fetch the latest persisted row to return exact database values and updated_at timestamp
    const [savedRows] = await pool.execute(
      `SELECT
        c.id,
        c.furniture_id AS furnitureId,
        f.name AS furnitureName,
        c.length,
        c.width,
        c.height,
        c.texture,
        c.updated_at AS updatedAt
      FROM configurations c
      INNER JOIN furniture f ON f.id = c.furniture_id
      WHERE c.furniture_id = ?`,
      [parsedFurnitureId]
    );

    // MySQL returns affectedRows === 1 for INSERT and 2 for ON DUPLICATE KEY UPDATE
    const isCreated = result.affectedRows === 1;

    res.status(isCreated ? 201 : 200).json({
      success: true,
      message: isCreated
        ? `Configuration saved for ${furnitureRows[0].name}.`
        : `Configuration updated for ${furnitureRows[0].name}.`,
      data: savedRows[0],
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  checkHealth,
  getAllFurniture,
  getFurnitureById,
  getAllConfigurations,
  getConfigurationByFurnitureId,
  saveConfiguration,
};
