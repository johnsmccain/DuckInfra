import { createPublicClient, createWalletClient, http, Address, parseEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { DuckInfraConfig, Provider, Model, Job, JobStatus } from './types';
import { ComputeRegistryClient } from './contracts/compute-registry';
import { ModelRegistryClient } from './contracts/model-registry';
import { EscrowEngineClient } from './contracts/escrow-engine';
import { ReputationClient } from './contracts/reputation';
import { IPFSClient } from './utils/ipfs';
import { SignatureUtils } from './utils/signature';
import { JobUtils } from './utils/job';

/**
 * Main SDK class for DuckInfra decentralized AI infrastructure
 * Provides high-level interfaces for interacting with all contracts
 */
export class DuckInfraSDK {
  public readonly config: DuckInfraConfig;
  public readonly computeRegistry: ComputeRegistryClient;
  public readonly modelRegistry: ModelRegistryClient;
  public readonly escrowEngine: EscrowEngineClient;
  public readonly reputation: ReputationClient;
  public readonly ipfs: IPFSClient;
  public readonly signature: SignatureUtils;
  public readonly jobUtils: JobUtils;

  private publicClient: any;
  private walletClient: any;
  private account: any;

  constructor(config: DuckInfraConfig, privateKey?: string) {
    this.config = config;
    
    // Initialize Viem clients
    this.publicClient = createPublicClient({
      chain: { id: config.chainId },
      transport: http(config.rpcUrl),
    });

    if (privateKey) {
      this.account = privateKeyToAccount(privateKey as `0x${string}`);
      this.walletClient = createWalletClient({
        account: this.account,
        chain: { id: config.chainId },
        transport: http(config.rpcUrl),
      });
    }

    // Initialize contract clients
    this.computeRegistry = new ComputeRegistryClient(
      this.publicClient,
      this.walletClient,
      config.contracts.computeRegistry
    );

    this.modelRegistry = new ModelRegistryClient(
      this.publicClient,
      this.walletClient,
      config.contracts.modelRegistry
    );

    this.escrowEngine = new EscrowEngineClient(
      this.publicClient,
      this.walletClient,
      config.contracts.escrowEngine
    );

    this.reputation = new ReputationClient(
      this.publicClient,
      this.walletClient,
      config.contracts.reputation
    );

    // Initialize utilities
    this.ipfs = new IPFSClient(config.ipfs);
    this.signature = new SignatureUtils();
    this.jobUtils = new JobUtils();
  }

  /**
   * Register as a compute provider
   */
  async registerProvider(
    stakeAmount: bigint,
    capacity: bigint,
    metadata: string
  ): Promise<bigint> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    // Validate inputs
    if (stakeAmount <= 0n) {
      throw new Error('Stake amount must be greater than 0');
    }
    if (capacity <= 0n) {
      throw new Error('Capacity must be greater than 0');
    }
    if (!metadata) {
      throw new Error('Metadata cannot be empty');
    }

    return await this.computeRegistry.registerProvider(stakeAmount, capacity, metadata);
  }

  /**
   * Publish a new AI model
   */
  async publishModel(
    modelName: string,
    description: string,
    artifactHash: string,
    metadataHash: string,
    price: bigint,
    modelType: string,
    modelSize: bigint,
    framework: string
  ): Promise<bigint> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    // Validate inputs
    if (!modelName) {
      throw new Error('Model name cannot be empty');
    }
    if (!artifactHash) {
      throw new Error('Artifact hash cannot be empty');
    }
    if (price <= 0n) {
      throw new Error('Price must be greater than 0');
    }

    return await this.modelRegistry.publishModel(
      modelName,
      description,
      artifactHash,
      metadataHash,
      price,
      modelType,
      modelSize,
      framework
    );
  }

  /**
   * Create a new inference job
   */
  async createJob(
    modelId: bigint,
    providerId: bigint,
    payment: bigint,
    challengeWindow: bigint,
    inputData: string
  ): Promise<bigint> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    // Validate inputs
    if (payment <= 0n) {
      throw new Error('Payment must be greater than 0');
    }
    if (challengeWindow <= 0n) {
      throw new Error('Challenge window must be greater than 0');
    }
    if (!inputData) {
      throw new Error('Input data cannot be empty');
    }

    return await this.escrowEngine.createJob(
      modelId,
      providerId,
      payment,
      challengeWindow,
      inputData
    );
  }

  /**
   * Accept a job as a provider
   */
  async acceptJob(jobId: bigint): Promise<void> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    await this.escrowEngine.acceptJob(jobId);
  }

  /**
   * Submit job result with signature
   */
  async submitResult(
    jobId: bigint,
    resultHash: string,
    signature: string
  ): Promise<void> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    if (!resultHash) {
      throw new Error('Result hash cannot be empty');
    }
    if (!signature) {
      throw new Error('Signature cannot be empty');
    }

    await this.escrowEngine.submitResult(jobId, resultHash, signature);
  }

  /**
   * Complete job and release payment
   */
  async completeJob(jobId: bigint): Promise<void> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    await this.escrowEngine.completeJob(jobId);
  }

  /**
   * Challenge a job result
   */
  async challengeJob(jobId: bigint, reason: string): Promise<void> {
    if (!this.walletClient) {
      throw new Error('Wallet client not initialized. Provide private key.');
    }

    if (!reason) {
      throw new Error('Challenge reason cannot be empty');
    }

    await this.escrowEngine.challengeJob(jobId, reason);
  }

  /**
   * Get provider information
   */
  async getProvider(providerId: bigint): Promise<Provider> {
    return await this.computeRegistry.getProvider(providerId);
  }

  /**
   * Get model information
   */
  async getModel(modelId: bigint): Promise<Model> {
    return await this.modelRegistry.getModel(modelId);
  }

  /**
   * Get job information
   */
  async getJob(jobId: bigint): Promise<Job> {
    return await this.escrowEngine.getJob(jobId);
  }

  /**
   * Get active providers with minimum capacity
   */
  async getActiveProviders(minCapacity: bigint): Promise<bigint[]> {
    return await this.computeRegistry.getActiveProviders(minCapacity);
  }

  /**
   * Get active models with filters
   */
  async getActiveModels(
    modelType: string = '',
    maxPrice: bigint = 0n,
    minSize: bigint = 0n
  ): Promise<bigint[]> {
    return await this.modelRegistry.getActiveModels(modelType, maxPrice, minSize);
  }

  /**
   * Get jobs by buyer
   */
  async getJobsByBuyer(buyer: Address): Promise<bigint[]> {
    return await this.escrowEngine.getJobsByBuyer(buyer);
  }

  /**
   * Get jobs by provider
   */
  async getJobsByProvider(provider: Address): Promise<bigint[]> {
    return await this.escrowEngine.getJobsByProvider(provider);
  }

  /**
   * Upload data to IPFS
   */
  async uploadToIPFS(data: any): Promise<string> {
    return await this.ipfs.upload(data);
  }

  /**
   * Download data from IPFS
   */
  async downloadFromIPFS(hash: string): Promise<any> {
    return await this.ipfs.download(hash);
  }

  /**
   * Sign job result
   */
  async signJobResult(jobId: bigint, resultHash: string): Promise<string> {
    if (!this.account) {
      throw new Error('Account not initialized. Provide private key.');
    }

    return await this.signature.signJobResult(
      this.account,
      jobId,
      resultHash,
      BigInt(this.config.chainId)
    );
  }

  /**
   * Verify job result signature
   */
  async verifyJobResultSignature(
    jobId: bigint,
    resultHash: string,
    signature: string,
    expectedSigner: Address
  ): Promise<boolean> {
    return await this.signature.verifyJobResultSignature(
      jobId,
      resultHash,
      signature,
      expectedSigner,
      BigInt(this.config.chainId)
    );
  }

  /**
   * Get total statistics
   */
  async getStatistics() {
    const [
      totalProviders,
      totalModels,
      totalJobs
    ] = await Promise.all([
      this.computeRegistry.getTotalProviders(),
      this.modelRegistry.getTotalModels(),
      this.escrowEngine.getTotalJobs()
    ]);

    return {
      totalProviders,
      totalModels,
      totalJobs
    };
  }

  /**
   * Listen to job creation events
   */
  async listenToJobEvents(callback: (event: any) => void) {
    return await this.escrowEngine.listenToJobEvents(callback);
  }

  /**
   * Listen to provider registration events
   */
  async listenToProviderEvents(callback: (event: any) => void) {
    return await this.computeRegistry.listenToProviderEvents(callback);
  }

  /**
   * Listen to model publication events
   */
  async listenToModelEvents(callback: (event: any) => void) {
    return await this.modelRegistry.listenToModelEvents(callback);
  }
}
