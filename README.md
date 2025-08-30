# 🦆 DuckInfra - Decentralized AI Infrastructure

> **DuckChain x AWS Hackathon Project** - AI Unchained (Aug 25 – Sep 1, 2025)

A complete decentralized AI infrastructure system that combines DePIN, federated learning, and verifiable inference using DuckChain smart contracts, $DUCK token utility, and AWS services for orchestration and audit.

## 🚀 Features

- **On-chain Smart Contracts**: Compute registry, model registry, escrow engine, and reputation system
- **Federated Learning**: Collaborative model training using Flower framework
- **Provider Network**: Decentralized compute providers for AI inference
- **Verifiable Execution**: Challenge-based verification with AWS replay audits
- **Web Dashboard**: Next.js frontend with wallet integration
- **AWS Orchestration**: Step Functions, ECS, S3, and DynamoDB infrastructure
- **Real-time Notifications**: Telegram bot for job alerts and disputes

## 🏗 Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Provider      │    │   Federated     │
│   (Next.js)     │    │   Node          │    │   Learning      │
│                 │    │   (Node.js/TS)  │    │   (Flower)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   DuckChain     │
                    │   Smart         │
                    │   Contracts     │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   AWS           │
                    │   Infrastructure│
                    │   (CDK)         │
                    └─────────────────┘
```

## 📁 Project Structure

```
duckinfra/
├── apps/
│   ├── web/              # Next.js frontend
│   ├── worker/           # Provider node (Node.js/TS)
│   └── federator/        # Flower coordinator + workers (Python)
├── packages/
│   ├── contracts/        # Foundry smart contracts
│   └── sdk/              # TypeScript SDK
├── infra/
│   └── aws-cdk/          # AWS infrastructure
└── docs/                 # Documentation
```

## 🛠 Tech Stack

- **Smart Contracts**: Solidity + Foundry
- **Frontend**: Next.js 15 + Viem/Wagmi
- **Backend**: Node.js (TypeScript)
- **Federated Learning**: Python + Flower
- **Storage**: IPFS + AWS S3
- **Infrastructure**: AWS CDK + Step Functions + ECS
- **Indexing**: SubQuery
- **Messaging**: Telegram Bot (Telegraf)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.9+
- Foundry
- Docker
- AWS CLI configured

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd duckinfra

# Install dependencies
npm install
cd packages/contracts && forge install
cd ../../apps/federator && pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration
```

### Development

```bash
# Start local blockchain
cd packages/contracts
forge anvil

# Deploy contracts
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast

# Start provider node
cd apps/worker
npm run dev

# Start federated learning
cd apps/federator
python coordinator.py

# Start frontend
cd apps/web
npm run dev
```

## 🧪 Testing

```bash
# Test smart contracts
cd packages/contracts
forge test

# Test provider node
cd apps/worker
npm test

# Test federated learning
cd apps/federator
python -m pytest tests/

# Integration tests
npm run test:integration
```

## 📊 Demo Flow

1. **Provider Registration**: Register as a compute provider and stake $DUCK tokens
2. **Federated Training**: Run collaborative model training across multiple nodes
3. **Model Publication**: Upload trained model to IPFS and register on-chain
4. **Inference Request**: Buyer creates inference job and pays in $DUCK
5. **Execution**: Provider downloads model and executes inference
6. **Verification**: Challenge window for result verification
7. **Settlement**: Release funds or slash stakes based on verification

## 🔧 Configuration

### Environment Variables

```bash
# Blockchain
DUCKCHAIN_RPC_URL=
PRIVATE_KEY=

# AWS
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# IPFS
NFT_STORAGE_TOKEN=

# Telegram
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

## 📈 Tokenomics

- **$DUCK Staking**: Providers stake tokens to participate
- **Job Payments**: Buyers pay in $DUCK for inference services
- **Rewards**: Successful providers earn $DUCK rewards
- **Slashing**: Failed verification results in stake slashing
- **Challenger Rewards**: Successful challenges earn $DUCK rewards

## 🔒 Security

- **Verifiable Execution**: All results are signed and verifiable
- **Challenge Window**: Time-limited dispute resolution
- **Stake Slashing**: Economic incentives for honest behavior
- **AWS Audit**: Trusted replay verification on AWS infrastructure

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🏆 Hackathon Submission

This project was built for the **DuckChain x AWS Hackathon (AI Unchained)** with the goal of creating a production-ready decentralized AI infrastructure system.

---

**Built with ❤️ for the DuckChain ecosystem**
