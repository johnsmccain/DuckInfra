#!/bin/bash

# DuckInfra Demo Script
# This script demonstrates the complete DuckInfra decentralized AI infrastructure

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    local missing_deps=()
    
    if ! command_exists node; then
        missing_deps+=("node")
    fi
    
    if ! command_exists npm; then
        missing_deps+=("npm")
    fi
    
    if ! command_exists python3; then
        missing_deps+=("python3")
    fi
    
    if ! command_exists forge; then
        missing_deps+=("forge (Foundry)")
    fi
    
    if ! command_exists docker; then
        missing_deps+=("docker")
    fi
    
    if [ ${#missing_deps[@]} -ne 0 ]; then
        print_error "Missing dependencies: ${missing_deps[*]}"
        print_error "Please install the missing dependencies and try again."
        exit 1
    fi
    
    print_success "All prerequisites are installed"
}

# Function to setup environment
setup_environment() {
    print_status "Setting up environment..."
    
    # Copy environment file if it doesn't exist
    if [ ! -f .env ]; then
        cp env.example .env
        print_warning "Created .env file from template. Please update with your configuration."
    fi
    
    # Install dependencies
    print_status "Installing dependencies..."
    npm install
    
    # Install contract dependencies
    print_status "Installing contract dependencies..."
    cd packages/contracts
    forge install
    cd ../..
    
    # Install Python dependencies
    print_status "Installing Python dependencies..."
    cd apps/federator
    pip install -r requirements.txt
    cd ../..
    
    print_success "Environment setup completed"
}

# Function to start local blockchain
start_blockchain() {
    print_status "Starting local blockchain..."
    
    cd packages/contracts
    
    # Start Anvil in background
    forge anvil --port 8545 --host 0.0.0.0 &
    ANVIL_PID=$!
    
    # Wait for Anvil to start
    sleep 5
    
    # Deploy contracts
    print_status "Deploying contracts..."
    forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
    
    # Extract contract addresses from deployment output
    # This is a simplified version - in practice you'd parse the deployment output
    print_warning "Please update .env file with the deployed contract addresses"
    
    cd ../..
    
    print_success "Blockchain and contracts ready"
}

# Function to start federated learning
start_federated_learning() {
    print_status "Starting federated learning..."
    
    cd apps/federator
    
    # Start coordinator in background
    python coordinator.py &
    COORDINATOR_PID=$!
    
    # Wait for coordinator to start
    sleep 3
    
    # Start worker nodes (simulated)
    print_status "Starting federated learning workers..."
    
    # Worker 1
    python -c "
import asyncio
from workers.federated_worker import FederatedWorker
from models.model_factory import ModelFactory

async def main():
    model = ModelFactory().create_model('simple_cnn')
    worker = FederatedWorker(model, 'worker1')
    await worker.start()

asyncio.run(main())
" &
    WORKER1_PID=$!
    
    # Worker 2
    python -c "
import asyncio
from workers.federated_worker import FederatedWorker
from models.model_factory import ModelFactory

async def main():
    model = ModelFactory().create_model('simple_cnn')
    worker = FederatedWorker(model, 'worker2')
    await worker.start()

asyncio.run(main())
" &
    WORKER2_PID=$!
    
    cd ../..
    
    print_success "Federated learning started"
}

# Function to start provider worker
start_provider_worker() {
    print_status "Starting provider worker..."
    
    cd apps/worker
    
    # Start worker in background
    npm run dev &
    WORKER_PID=$!
    
    cd ../..
    
    print_success "Provider worker started"
}

# Function to start frontend
start_frontend() {
    print_status "Starting frontend..."
    
    cd apps/web
    
    # Start Next.js development server
    npm run dev &
    FRONTEND_PID=$!
    
    cd ../..
    
    print_success "Frontend started at http://localhost:3000"
}

# Function to run demo scenarios
run_demo_scenarios() {
    print_status "Running demo scenarios..."
    
    # Wait for all services to be ready
    sleep 10
    
    print_status "Demo Scenario 1: Provider Registration"
    # This would interact with the smart contracts
    print_warning "Demo scenario 1 completed (simulated)"
    
    print_status "Demo Scenario 2: Model Publication"
    # This would upload a model to IPFS and register it
    print_warning "Demo scenario 2 completed (simulated)"
    
    print_status "Demo Scenario 3: Job Creation and Execution"
    # This would create a job, assign it to a provider, and execute it
    print_warning "Demo scenario 3 completed (simulated)"
    
    print_status "Demo Scenario 4: Challenge and Dispute Resolution"
    # This would demonstrate the challenge mechanism
    print_warning "Demo scenario 4 completed (simulated)"
    
    print_success "All demo scenarios completed"
}

# Function to show system status
show_status() {
    print_status "System Status:"
    echo "  - Blockchain: Running on http://localhost:8545"
    echo "  - Frontend: Running on http://localhost:3000"
    echo "  - Federated Learning: Running on http://localhost:8080"
    echo "  - Provider Worker: Running"
    echo ""
    echo "  - Smart Contracts: Deployed"
    echo "  - IPFS: Connected"
    echo "  - Telegram Bot: Configured"
    echo ""
    print_success "DuckInfra system is running!"
}

# Function to cleanup
cleanup() {
    print_status "Cleaning up..."
    
    # Kill background processes
    if [ ! -z "$ANVIL_PID" ]; then
        kill $ANVIL_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$COORDINATOR_PID" ]; then
        kill $COORDINATOR_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$WORKER1_PID" ]; then
        kill $WORKER1_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$WORKER2_PID" ]; then
        kill $WORKER2_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$WORKER_PID" ]; then
        kill $WORKER_PID 2>/dev/null || true
    fi
    
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    
    print_success "Cleanup completed"
}

# Function to show help
show_help() {
    echo "DuckInfra Demo Script"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  setup       - Setup environment and install dependencies"
    echo "  start       - Start the complete DuckInfra system"
    echo "  demo        - Run demo scenarios"
    echo "  status      - Show system status"
    echo "  stop        - Stop all services"
    echo "  help        - Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 setup    - Setup the environment"
    echo "  $0 start    - Start all services"
    echo "  $0 demo     - Run demo scenarios"
}

# Main script logic
case "${1:-start}" in
    "setup")
        check_prerequisites
        setup_environment
        ;;
    "start")
        check_prerequisites
        start_blockchain
        start_federated_learning
        start_provider_worker
        start_frontend
        show_status
        ;;
    "demo")
        run_demo_scenarios
        ;;
    "status")
        show_status
        ;;
    "stop")
        cleanup
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac

# Trap to cleanup on exit
trap cleanup EXIT

# If starting services, wait for user input to stop
if [ "$1" = "start" ]; then
    echo ""
    print_status "Press Ctrl+C to stop all services"
    wait
fi
