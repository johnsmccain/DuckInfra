import dotenv from 'dotenv';
import { DuckInfraSDK } from '@duckinfra/sdk';
import { WorkerNode } from './worker-node';
import { InferenceEngine } from './inference-engine';
import { JobProcessor } from './job-processor';
import { TelegramBot } from './telegram-bot';
import { Logger } from './utils/logger';

// Load environment variables
dotenv.config();

const logger = new Logger('Worker');

async function main() {
  try {
    logger.info('Starting DuckInfra Provider Node...');

    // Validate required environment variables
    const requiredEnvVars = [
      'PRIVATE_KEY',
      'DUCKCHAIN_RPC_URL',
      'COMPUTE_REGISTRY_ADDRESS',
      'MODEL_REGISTRY_ADDRESS',
      'ESCROW_ENGINE_ADDRESS',
      'REPUTATION_ADDRESS',
      'DUCK_TOKEN_ADDRESS'
    ];

    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        throw new Error(`Missing required environment variable: ${envVar}`);
      }
    }

    // Initialize SDK configuration
    const config = {
      rpcUrl: process.env.DUCKCHAIN_RPC_URL!,
      chainId: parseInt(process.env.CHAIN_ID || '31337'),
      contracts: {
        computeRegistry: process.env.COMPUTE_REGISTRY_ADDRESS! as `0x${string}`,
        modelRegistry: process.env.MODEL_REGISTRY_ADDRESS! as `0x${string}`,
        escrowEngine: process.env.ESCROW_ENGINE_ADDRESS! as `0x${string}`,
        reputation: process.env.REPUTATION_ADDRESS! as `0x${string}`,
        duckToken: process.env.DUCK_TOKEN_ADDRESS! as `0x${string}`
      },
      ipfs: {
        gateway: process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
        nftStorageToken: process.env.NFT_STORAGE_TOKEN
      }
    };

    // Initialize SDK
    const sdk = new DuckInfraSDK(config, process.env.PRIVATE_KEY);

    // Initialize components
    const inferenceEngine = new InferenceEngine();
    const jobProcessor = new JobProcessor(sdk, inferenceEngine);
    
    // Initialize Telegram bot if token is provided
    let telegramBot: TelegramBot | null = null;
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      telegramBot = new TelegramBot(
        process.env.TELEGRAM_BOT_TOKEN,
        process.env.TELEGRAM_CHAT_ID
      );
    }

    // Initialize worker node
    const workerNode = new WorkerNode(
      sdk,
      jobProcessor,
      telegramBot,
      {
        providerId: parseInt(process.env.PROVIDER_ID || '0'),
        autoRegister: process.env.AUTO_REGISTER === 'true',
        stakeAmount: process.env.STAKE_AMOUNT || '1000000000000000000000', // 1000 DUCK
        capacity: process.env.CAPACITY || '1000000', // 1M FLOPs
        metadata: process.env.PROVIDER_METADATA || 'QmProviderMetadata',
        pollingInterval: parseInt(process.env.POLLING_INTERVAL || '30000'), // 30 seconds
        maxConcurrentJobs: parseInt(process.env.MAX_CONCURRENT_JOBS || '5')
      }
    );

    // Start the worker node
    await workerNode.start();

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Received SIGINT, shutting down gracefully...');
      await workerNode.stop();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('Received SIGTERM, shutting down gracefully...');
      await workerNode.stop();
      process.exit(0);
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start worker node:', error);
    process.exit(1);
  }
}

// Start the application
if (require.main === module) {
  main().catch((error) => {
    logger.error('Application failed to start:', error);
    process.exit(1);
  });
}
