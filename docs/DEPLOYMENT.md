# DuckInfra Deployment Guide

This guide provides step-by-step instructions for deploying the DuckInfra decentralized AI infrastructure system.

## Prerequisites

Before deploying DuckInfra, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Python** (v3.9 or higher)
- **Foundry** (for smart contract development)
- **Docker** (for containerized services)
- **Git** (for version control)

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd duckinfra

# Install dependencies
npm install

# Setup environment
cp env.example .env
# Edit .env with your configuration
```

### 2. Deploy Smart Contracts

```bash
# Navigate to contracts directory
cd packages/contracts

# Install Foundry dependencies
forge install

# Start local blockchain (for development)
forge anvil --port 8545 --host 0.0.0.0

# In another terminal, deploy contracts
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

### 3. Update Environment Variables

After contract deployment, update your `.env` file with the deployed contract addresses:

```bash
# Copy addresses from deployment output
COMPUTE_REGISTRY_ADDRESS=0x...
MODEL_REGISTRY_ADDRESS=0x...
ESCROW_ENGINE_ADDRESS=0x...
REPUTATION_ADDRESS=0x...
DUCK_TOKEN_ADDRESS=0x...
```

### 4. Start Services

```bash
# Start all services using the demo script
chmod +x demo.sh
./demo.sh start

# Or start services individually:

# Start federated learning
cd apps/federator
python coordinator.py

# Start provider worker
cd apps/worker
npm run dev

# Start frontend
cd apps/web
npm run dev
```

## Production Deployment

### Smart Contracts (DuckChain Mainnet)

1. **Configure Network**
   ```bash
   # Update foundry.toml with mainnet configuration
   [rpc_endpoints]
   duckchain = "https://rpc.duckchain.com"
   
   [etherscan]
   duckchain = { key = "${ETHERSCAN_API_KEY}" }
   ```

2. **Deploy Contracts**
   ```bash
   cd packages/contracts
   forge script script/Deploy.s.sol --rpc-url $DUCKCHAIN_RPC_URL --broadcast --verify
   ```

3. **Verify Contracts**
   ```bash
   forge verify-contract <CONTRACT_ADDRESS> <CONTRACT_NAME> --chain duckchain
   ```

### AWS Infrastructure

1. **Install AWS CDK**
   ```bash
   npm install -g aws-cdk
   ```

2. **Deploy Infrastructure**
   ```bash
   cd infra/aws-cdk
   npm install
   cdk deploy --all
   ```

3. **Configure Environment**
   ```bash
   # Update .env with AWS configuration
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   ```

### Provider Nodes

1. **Setup Provider Server**
   ```bash
   # Install dependencies
   cd apps/worker
   npm install
   npm run build
   ```

2. **Configure Provider**
   ```bash
   # Update .env with provider configuration
   PROVIDER_ID=0
   AUTO_REGISTER=true
   STAKE_AMOUNT=1000000000000000000000
   CAPACITY=1000000
   ```

3. **Start Provider**
   ```bash
   npm start
   ```

### Frontend Deployment

1. **Build Application**
   ```bash
   cd apps/web
   npm run build
   ```

2. **Deploy to Vercel/Netlify**
   ```bash
   # For Vercel
   vercel --prod
   
   # For Netlify
   netlify deploy --prod
   ```

3. **Configure Environment Variables**
   - Set all `NEXT_PUBLIC_*` variables in your deployment platform
   - Ensure contract addresses are correct for the target network

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DUCKCHAIN_RPC_URL` | DuckChain RPC endpoint | Yes |
| `CHAIN_ID` | Chain ID for DuckChain | Yes |
| `PRIVATE_KEY` | Private key for transactions | Yes |
| `COMPUTE_REGISTRY_ADDRESS` | Deployed ComputeRegistry address | Yes |
| `MODEL_REGISTRY_ADDRESS` | Deployed ModelRegistry address | Yes |
| `ESCROW_ENGINE_ADDRESS` | Deployed EscrowEngine address | Yes |
| `REPUTATION_ADDRESS` | Deployed Reputation address | Yes |
| `DUCK_TOKEN_ADDRESS` | DUCK token contract address | Yes |
| `IPFS_GATEWAY` | IPFS gateway URL | No |
| `NFT_STORAGE_TOKEN` | NFT.Storage API token | No |
| `AWS_REGION` | AWS region for infrastructure | No |
| `AWS_ACCESS_KEY_ID` | AWS access key | No |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | No |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | No |
| `TELEGRAM_CHAT_ID` | Telegram chat ID | No |

### Network Configuration

#### Development (Local)
```bash
DUCKCHAIN_RPC_URL=http://localhost:8545
CHAIN_ID=31337
```

#### Testnet
```bash
DUCKCHAIN_RPC_URL=https://testnet-rpc.duckchain.com
CHAIN_ID=1337
```

#### Mainnet
```bash
DUCKCHAIN_RPC_URL=https://rpc.duckchain.com
CHAIN_ID=1
```

## Monitoring and Maintenance

### Health Checks

1. **Smart Contracts**
   ```bash
   # Check contract deployment
   forge verify-contract <ADDRESS> <CONTRACT> --chain duckchain
   
   # Check contract state
   cast call <ADDRESS> "getTotalProviders()" --rpc-url $DUCKCHAIN_RPC_URL
   ```

2. **Provider Nodes**
   ```bash
   # Check provider status
   curl http://localhost:3001/health
   
   # Check logs
   tail -f logs/worker.log
   ```

3. **Frontend**
   ```bash
   # Check frontend health
   curl http://localhost:3000/api/health
   ```

### Logging

Configure logging for different components:

```bash
# Worker logs
cd apps/worker
npm run dev > logs/worker.log 2>&1

# Federated learning logs
cd apps/federator
python coordinator.py > logs/federator.log 2>&1

# Frontend logs
cd apps/web
npm run dev > logs/frontend.log 2>&1
```

### Backup and Recovery

1. **Smart Contract State**
   ```bash
   # Export contract state
   cast call <ADDRESS> "getAllData()" --rpc-url $DUCKCHAIN_RPC_URL > backup.json
   ```

2. **IPFS Data**
   ```bash
   # Backup IPFS data
   ipfs add -r /path/to/ipfs/data > ipfs_backup.txt
   ```

3. **Database Backups**
   ```bash
   # Backup DynamoDB tables
   aws dynamodb create-backup --table-name duckinfra-models
   aws dynamodb create-backup --table-name duckinfra-jobs
   ```

## Security Considerations

### Private Key Management

- Never commit private keys to version control
- Use environment variables or secure key management systems
- Consider using hardware wallets for production deployments

### Access Control

- Implement proper access controls for AWS resources
- Use IAM roles and policies
- Enable CloudTrail for audit logging

### Network Security

- Use HTTPS for all external communications
- Implement rate limiting
- Configure firewalls appropriately

### Smart Contract Security

- Audit all smart contracts before deployment
- Use multi-signature wallets for contract upgrades
- Implement emergency pause mechanisms

## Troubleshooting

### Common Issues

1. **Contract Deployment Fails**
   ```bash
   # Check gas settings
   forge script script/Deploy.s.sol --gas-price 20000000000
   
   # Check network connectivity
   curl -X POST -H "Content-Type: application/json" --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' $DUCKCHAIN_RPC_URL
   ```

2. **Provider Node Not Starting**
   ```bash
   # Check environment variables
   cat .env | grep PROVIDER
   
   # Check blockchain connectivity
   cast block-number --rpc-url $DUCKCHAIN_RPC_URL
   ```

3. **Frontend Connection Issues**
   ```bash
   # Check contract addresses
   echo $NEXT_PUBLIC_COMPUTE_REGISTRY_ADDRESS
   
   # Check network configuration
   echo $NEXT_PUBLIC_CHAIN_ID
   ```

### Performance Optimization

1. **Database Optimization**
   - Use appropriate indexes
   - Implement caching strategies
   - Monitor query performance

2. **Network Optimization**
   - Use CDN for static assets
   - Implement connection pooling
   - Optimize RPC calls

3. **Smart Contract Optimization**
   - Batch operations where possible
   - Use events for off-chain data
   - Optimize gas usage

## Support

For support and questions:

- **Documentation**: Check the `/docs` directory
- **Issues**: Create an issue on GitHub
- **Discord**: Join our community Discord
- **Email**: support@duckinfra.com

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
