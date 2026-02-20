const Property = require('../models/Property');
const KafkaService = require('../services/KafkaService');
const ReplicationService = require('../services/ReplicationService');
const { markProcessed } = require('../middleware/idempotency');

const REGION = process.env.REGION;

class PropertyController {
    static async updateProperty(req, res) {
        const { id } = req.params;
        const { price, version } = req.body;
        const requestId = req.headers['x-request-id'];

        try {
            // Atomic update with version check
            const updatedRecord = await Property.updateWithOptimisticLock(id, price, version);

            if (!updatedRecord) {
                return res.status(409).json({ error: 'Conflict: Version mismatch or record not found' });
            }

            // Publish update to Kafka
            await KafkaService.sendUpdate({
                ...updatedRecord,
                region_origin: REGION
            });

            // Mark request as processed for idempotency
            markProcessed(requestId);

            res.status(200).json(updatedRecord);
        } catch (err) {
            console.error('Update Controller Error:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    static getHealth(req, res) {
        res.status(200).send('OK');
    }

    static getReplicationLag(req, res) {
        const lag = ReplicationService.getLagSeconds();
        res.status(200).json({ lag_seconds: lag });
    }
}

module.exports = PropertyController;
