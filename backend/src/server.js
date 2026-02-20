const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const { initKafka } = require('./services/KafkaService');
const { startReplication } = require('./services/ReplicationService');
const propertyRoutes = require('./routes/propertyRoutes');

const app = express();
const PORT = process.env.PORT || 8000;
const REGION = process.env.REGION;

app.use(express.json());

// Load Routes
app.use('/', propertyRoutes);

async function bootstrap() {
  let connected = false;
  let retries = 5;

  while (!connected && retries > 0) {
    try {
      console.log(`Starting services for ${REGION} (Retries left: ${retries})...`);

      // Initialize Kafka (Admin + Producer)
      await initKafka();

      // Start Replication (Consumer)
      await startReplication();

      connected = true;
    } catch (error) {
      console.error('Bootstrap failure, retrying in 5s...', error.message);
      retries--;
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  if (!connected) {
    console.error('Failed to bootstrap infrastructure. Exiting.');
    process.exit(1);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend service (${REGION}) listening on port ${PORT}`);
  });
}

bootstrap();
