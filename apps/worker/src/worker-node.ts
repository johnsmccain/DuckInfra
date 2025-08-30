import { DuckInfraSDK, Job, JobStatus } from '@duckinfra/sdk';
import { JobProcessor } from './job-processor';
import { TelegramBot } from './telegram-bot';
import { Logger } from './utils/logger';
import { EventEmitter } from 'events';

export interface WorkerConfig {
  providerId: number;
  autoRegister: boolean;
  stakeAmount: string;
  capacity: string;
  metadata: string;
  pollingInterval: number;
  maxConcurrentJobs: number;
}

export class WorkerNode extends EventEmitter {
  private sdk: DuckInfraSDK;
  private jobProcessor: JobProcessor;
  private telegramBot: TelegramBot | null;
  private config: WorkerConfig;
  private logger: Logger;
  private isRunning: boolean = false;
  private pollingTimer: NodeJS.Timeout | null = null;
  private activeJobs: Set<bigint> = new Set();
  private providerAddress: string | null = null;

  constructor(
    sdk: DuckInfraSDK,
    jobProcessor: JobProcessor,
    telegramBot: TelegramBot | null,
    config: WorkerConfig
  ) {
    super();
    this.sdk = sdk;
    this.jobProcessor = jobProcessor;
    this.telegramBot = telegramBot;
    this.config = config;
    this.logger = new Logger('WorkerNode');
  }

  async start(): Promise<void> {
    try {
      this.logger.info('Starting worker node...');

      // Get provider address from SDK
      this.providerAddress = await this.sdk.computeRegistry.getProviderAddress();

      // Auto-register if enabled and not already registered
      if (this.config.autoRegister && this.config.providerId === 0) {
        await this.registerProvider();
      }

      // Validate provider registration
      if (this.config.providerId > 0) {
        const provider = await this.sdk.getProvider(BigInt(this.config.providerId));
        if (!provider.isActive) {
          throw new Error(`Provider ${this.config.providerId} is not active`);
        }
        this.logger.info(`Using registered provider: ${this.config.providerId}`);
      }

      // Start polling for jobs
      this.isRunning = true;
      this.startPolling();

      // Listen to job events
      this.setupEventListeners();

      this.logger.info('Worker node started successfully');
      await this.notifyTelegram('🟢 Worker node started successfully');

    } catch (error) {
      this.logger.error('Failed to start worker node:', error);
      throw error;
    }
  }

  async stop(): Promise<void> {
    this.logger.info('Stopping worker node...');
    
    this.isRunning = false;
    
    if (this.pollingTimer) {
      clearTimeout(this.pollingTimer);
      this.pollingTimer = null;
    }

    // Wait for active jobs to complete
    if (this.activeJobs.size > 0) {
      this.logger.info(`Waiting for ${this.activeJobs.size} active jobs to complete...`);
      await this.waitForActiveJobs();
    }

    await this.notifyTelegram('🔴 Worker node stopped');
    this.logger.info('Worker node stopped');
  }

  private async registerProvider(): Promise<void> {
    try {
      this.logger.info('Auto-registering as provider...');
      
      const providerId = await this.sdk.registerProvider(
        BigInt(this.config.stakeAmount),
        BigInt(this.config.capacity),
        this.config.metadata
      );

      this.config.providerId = Number(providerId);
      this.logger.info(`Successfully registered as provider: ${providerId}`);
      await this.notifyTelegram(`✅ Registered as provider: ${providerId}`);

    } catch (error) {
      this.logger.error('Failed to register provider:', error);
      throw error;
    }
  }

  private startPolling(): void {
    if (!this.isRunning) return;

    this.pollForJobs().catch((error) => {
      this.logger.error('Error during job polling:', error);
    });

    this.pollingTimer = setTimeout(() => {
      this.startPolling();
    }, this.config.pollingInterval);
  }

  private async pollForJobs(): Promise<void> {
    try {
      // Get jobs assigned to this provider
      const jobIds = await this.sdk.getJobsByProvider(this.providerAddress as `0x${string}`);
      
      for (const jobId of jobIds) {
        if (this.activeJobs.has(jobId)) {
          continue; // Job already being processed
        }

        if (this.activeJobs.size >= this.config.maxConcurrentJobs) {
          this.logger.warn('Maximum concurrent jobs reached, skipping new jobs');
          break;
        }

        const job = await this.sdk.getJob(jobId);
        
        if (job.status === JobStatus.Created) {
          await this.processNewJob(job);
        } else if (job.status === JobStatus.Accepted) {
          await this.processAcceptedJob(job);
        }
      }

    } catch (error) {
      this.logger.error('Error polling for jobs:', error);
    }
  }

  private async processNewJob(job: Job): Promise<void> {
    try {
      this.logger.info(`Processing new job: ${job.jobId}`);
      this.activeJobs.add(job.jobId);

      // Accept the job
      await this.sdk.acceptJob(job.jobId);
      this.logger.info(`Accepted job: ${job.jobId}`);

      // Process the job
      await this.jobProcessor.processJob(job);
      
      this.activeJobs.delete(job.jobId);
      await this.notifyTelegram(`✅ Completed job: ${job.jobId}`);

    } catch (error) {
      this.logger.error(`Error processing job ${job.jobId}:`, error);
      this.activeJobs.delete(job.jobId);
      await this.notifyTelegram(`❌ Failed job: ${job.jobId} - ${error.message}`);
    }
  }

  private async processAcceptedJob(job: Job): Promise<void> {
    try {
      this.logger.info(`Processing accepted job: ${job.jobId}`);
      this.activeJobs.add(job.jobId);

      // Process the job
      await this.jobProcessor.processJob(job);
      
      this.activeJobs.delete(job.jobId);
      await this.notifyTelegram(`✅ Completed job: ${job.jobId}`);

    } catch (error) {
      this.logger.error(`Error processing accepted job ${job.jobId}:`, error);
      this.activeJobs.delete(job.jobId);
      await this.notifyTelegram(`❌ Failed job: ${job.jobId} - ${error.message}`);
    }
  }

  private setupEventListeners(): void {
    // Listen to job creation events
    this.sdk.listenToJobEvents((event) => {
      this.logger.info('Received job event:', event);
      this.emit('jobEvent', event);
    });

    // Listen to provider events
    this.sdk.listenToProviderEvents((event) => {
      this.logger.info('Received provider event:', event);
      this.emit('providerEvent', event);
    });
  }

  private async waitForActiveJobs(): Promise<void> {
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (this.activeJobs.size === 0) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 1000);
    });
  }

  private async notifyTelegram(message: string): Promise<void> {
    if (this.telegramBot) {
      try {
        await this.telegramBot.sendMessage(message);
      } catch (error) {
        this.logger.error('Failed to send Telegram notification:', error);
      }
    }
  }

  // Public methods for monitoring
  getStatus() {
    return {
      isRunning: this.isRunning,
      providerId: this.config.providerId,
      activeJobs: Array.from(this.activeJobs),
      activeJobCount: this.activeJobs.size,
      maxConcurrentJobs: this.config.maxConcurrentJobs
    };
  }

  getActiveJobs(): bigint[] {
    return Array.from(this.activeJobs);
  }
}
