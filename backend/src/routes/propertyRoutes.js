const express = require('express');
const PropertyController = require('../controllers/PropertyController');
const { checkIdempotency } = require('../middleware/idempotency');

const router = express.Router();

// Health Check (Matches any region prefix for failover)
router.get('/:region/health', PropertyController.getHealth);

// Replication Lag
router.get('/:region/replication-lag', PropertyController.getReplicationLag);

// Update Property
router.put('/:region/properties/:id', checkIdempotency, PropertyController.updateProperty);

module.exports = router;
