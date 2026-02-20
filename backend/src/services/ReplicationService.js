const kafka = require('../config/kafka');
const Property = require('../models/Property');

const REGION = process.env.REGION;
const consumer = kafka.consumer({ groupId: `property-updates-group-${REGION}` });

let lastConsumedMessageTime = null;

async function startReplication() {
    await consumer.connect();
    await consumer.subscribe({ topic: 'property-updates', fromBeginning: false });
    console.log('Kafka Consumer connected and subscribed');

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const payload = JSON.parse(message.value.toString());
                if (payload.region_origin === REGION) return;

                console.log(`[Replication] Received update for ${payload.id} from ${payload.region_origin}`);
                await Property.applyReplicationUpdate(payload);
                lastConsumedMessageTime = new Date(payload.updated_at);
            } catch (err) {
                console.error('Replication Error:', err.message);
            }
        },
    });
}

function getLagSeconds() {
    if (!lastConsumedMessageTime) return 0;
    return (new Date() - lastConsumedMessageTime) / 1000;
}

module.exports = { startReplication, getLagSeconds };
