const kafka = require('../config/kafka');

const producer = kafka.producer();

async function initKafka() {
    const admin = kafka.admin();
    try {
        await admin.connect();
        const topics = await admin.listTopics();
        if (!topics.includes('property-updates')) {
            await admin.createTopics({
                topics: [{ topic: 'property-updates', numPartitions: 1, replicationFactor: 1 }],
            });
            console.log('Created topic: property-updates');
        }
    } catch (err) {
        console.error('Kafka Init Error:', err.message);
        throw err;
    } finally {
        await admin.disconnect();
    }

    await producer.connect();
    console.log('Kafka Producer connected');
}

async function sendUpdate(message) {
    await producer.send({
        topic: 'property-updates',
        messages: [{ value: JSON.stringify(message) }],
    });
}

module.exports = { initKafka, sendUpdate, producer };
