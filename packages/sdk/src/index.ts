// Core SDK exports
export { DuckInfraSDK } from './sdk';
export { DuckInfraConfig } from './types';

// Contract interactions
export { ComputeRegistryClient } from './contracts/compute-registry';
export { ModelRegistryClient } from './contracts/model-registry';
export { EscrowEngineClient } from './contracts/escrow-engine';
export { ReputationClient } from './contracts/reputation';

// Utilities
export { IPFSClient } from './utils/ipfs';
export { SignatureUtils } from './utils/signature';
export { JobUtils } from './utils/job';

// Types
export type {
  Provider,
  Model,
  Job,
  JobStatus,
  ProviderReputation,
  DuckInfraConfig as Config
} from './types';
