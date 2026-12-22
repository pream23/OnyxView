const express = require('express');
const {
  checkHealth,
  getAllFurniture,
  getFurnitureById,
  getAllConfigurations,
  getConfigurationByFurnitureId,
  saveConfiguration,
} = require('../controllers/furnitureController');

const router = express.Router();

// Health check route
router.get('/health', checkHealth);

// Furniture catalog routes
router.get('/furniture', getAllFurniture);
router.get('/furniture/:id', getFurnitureById);

// Configuration routes
router.get('/configurations', getAllConfigurations);
router.get('/configurations/:furnitureId', getConfigurationByFurnitureId);
router.post('/configurations', saveConfiguration);

module.exports = router;
