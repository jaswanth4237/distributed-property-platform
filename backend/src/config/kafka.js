const { Kafka } = require('kafkajs');

const REGION = process.env.REGION;
const KAFKA_BROKER = process.env.KAFKA_BROKER;

const kafka = new Kafka({
    clientId: `backend-${REGION}`,
    brokers: [KAFKA_BROKER],
    retry: {
        initialRetryTime: 100,
        retries: 8
    }
});

module.exports = kafka;
