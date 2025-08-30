import { Address, PublicClient, WalletClient } from 'viem';

// Configuration types
export interface DuckInfraConfig {
  rpcUrl: string;
  chainId: number;
  contracts: {
    computeRegistry: Address;
    modelRegistry: Address;
    escrowEngine: Address;
    reputation: Address;
    duckToken: Address;
  };
  ipfs: {
    gateway: string;
    nftStorageToken?: string;
  };
  aws?: {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
}

// Contract types
export interface Provider {
  providerAddress: Address;
  stakeAmount: bigint;
  capacity: bigint;
  metadata: string;
  isActive: boolean;
  reputation: bigint;
  totalJobsCompleted: bigint;
  totalJobsFailed: bigint;
  registeredAt: bigint;
}

export interface Model {
  publisher: Address;
  modelName: string;
  description: string;
  artifactHash: string;
  metadataHash: string;
  price: bigint;
  totalPurchases: bigint;
  totalRevenue: bigint;
  isActive: boolean;
  publishedAt: bigint;
  updatedAt: bigint;
  modelType: string;
  modelSize: bigint;
  framework: string;
}

export enum JobStatus {
  Created = 0,
  Accepted = 1,
  Completed = 2,
  Challenged = 3,
  Disputed = 4,
  Cancelled = 5
}

export interface Job {
  buyer: Address;
  modelId: bigint;
  providerId: bigint;
  payment: bigint;
  challengeWindow: bigint;
  createdAt: bigint;
  acceptedAt: bigint;
  completedAt: bigint;
  inputData: string;
  resultHash: string;
  resultSignature: string;
  provider: Address;
  status: JobStatus;
  challengeDeadline: bigint;
  challenger: Address;
  challengeReason: string;
}

export interface ProviderReputation {
  reputation: bigint;
  totalJobsCompleted: bigint;
  totalJobsFailed: bigint;
  totalStakeSlashed: bigint;
  lastUpdated: bigint;
  isBlacklisted: boolean;
}

// API types
export interface CreateJobRequest {
  modelId: bigint;
  providerId: bigint;
  payment: bigint;
  challengeWindow: bigint;
  inputData: string;
}

export interface SubmitResultRequest {
  jobId: bigint;
  resultHash: string;
  signature: string;
}

export interface RegisterProviderRequest {
  stakeAmount: bigint;
  capacity: bigint;
  metadata: string;
}

export interface PublishModelRequest {
  modelName: string;
  description: string;
  artifactHash: string;
  metadataHash: string;
  price: bigint;
  modelType: string;
  modelSize: bigint;
  framework: string;
}

// Event types
export interface JobCreatedEvent {
  jobId: bigint;
  buyer: Address;
  modelId: bigint;
  providerId: bigint;
  payment: bigint;
  challengeWindow: bigint;
  inputData: string;
}

export interface ResultSubmittedEvent {
  jobId: bigint;
  provider: Address;
  resultHash: string;
  signature: string;
  submittedAt: bigint;
}

export interface JobCompletedEvent {
  jobId: bigint;
  provider: Address;
  payment: bigint;
  completedAt: bigint;
}

// Utility types
export interface SignatureData {
  jobId: bigint;
  resultHash: string;
  chainId: bigint;
}

export interface IPFSMetadata {
  name: string;
  description: string;
  image?: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
}

export interface ModelMetadata extends IPFSMetadata {
  modelType: string;
  framework: string;
  modelSize: number;
  parameters: number;
  accuracy?: number;
  trainingData?: string;
  license?: string;
}

export interface JobResult {
  jobId: bigint;
  result: any;
  metadata: {
    executionTime: number;
    memoryUsage: number;
    gpuUsage?: number;
  };
}

// Error types
export class DuckInfraError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'DuckInfraError';
  }
}

export class ContractError extends DuckInfraError {
  constructor(message: string, public contractAddress?: Address) {
    super(message, 'CONTRACT_ERROR');
    this.name = 'ContractError';
  }
}

export class ValidationError extends DuckInfraError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}
