#!/usr/bin/env python3
"""
DuckInfra Federated Learning Coordinator
Manages federated learning rounds and publishes models to IPFS
"""

import os
import asyncio
import logging
from typing import List, Dict, Any
from dataclasses import dataclass
from datetime import datetime
import json

import flwr as fl
from flwr.server import ServerConfig
from flwr.server.strategy import FedAvg
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset
import numpy as np
from dotenv import load_dotenv

from models.model_factory import ModelFactory
from utils.ipfs_client import IPFSClient
from utils.model_registry import ModelRegistry
from workers.federated_worker import FederatedWorker
from utils.logger import setup_logger

# Load environment variables
load_dotenv()

@dataclass
class FederatedConfig:
    """Configuration for federated learning"""
    num_rounds: int = 10
    min_fit_clients: int = 2
    min_evaluate_clients: int = 2
    min_available_clients: int = 2
    fraction_fit: float = 1.0
    fraction_evaluate: float = 1.0
    model_name: str = "simple_cnn"
    dataset_name: str = "mnist"
    batch_size: int = 32
    learning_rate: float = 0.01
    epochs_per_round: int = 1
    ipfs_gateway: str = "https://ipfs.io/ipfs/"
    nft_storage_token: str = None

class FederatedCoordinator:
    """Main coordinator for federated learning"""
    
    def __init__(self, config: FederatedConfig):
        self.config = config
        self.logger = setup_logger("FederatedCoordinator")
        self.ipfs_client = IPFSClient(config.ipfs_gateway, config.nft_storage_token)
        self.model_registry = ModelRegistry()
        
        # Initialize model factory
        self.model_factory = ModelFactory()
        
        # Create global model
        self.global_model = self.model_factory.create_model(config.model_name)
        
        # Training history
        self.training_history = {
            "rounds": [],
            "metrics": [],
            "model_hashes": []
        }
        
    def create_strategy(self) -> FedAvg:
        """Create federated learning strategy"""
        return FedAvg(
            min_fit_clients=self.config.min_fit_clients,
            min_evaluate_clients=self.config.min_evaluate_clients,
            min_available_clients=self.config.min_available_clients,
            fraction_fit=self.config.fraction_fit,
            fraction_evaluate=self.config.fraction_evaluate,
            on_fit_config_fn=self.get_fit_config,
            on_evaluate_config_fn=self.get_evaluate_config,
            initial_parameters=fl.common.ndarrays_to_parameters(
                [val.cpu().numpy() for _, val in self.global_model.state_dict().items()]
            ),
        )
    
    def get_fit_config(self, server_round: int) -> Dict[str, Any]:
        """Get configuration for fit round"""
        return {
            "epochs": self.config.epochs_per_round,
            "batch_size": self.config.batch_size,
            "learning_rate": self.config.learning_rate,
            "round": server_round,
        }
    
    def get_evaluate_config(self, server_round: int) -> Dict[str, Any]:
        """Get configuration for evaluate round"""
        return {
            "batch_size": self.config.batch_size,
            "round": server_round,
        }
    
    async def save_model_to_ipfs(self, model: nn.Module, round_num: int) -> str:
        """Save model to IPFS and return hash"""
        try:
            # Save model state dict
            model_state = model.state_dict()
            
            # Convert to serializable format
            model_data = {
                "state_dict": {k: v.cpu().numpy().tolist() for k, v in model_state.items()},
                "model_name": self.config.model_name,
                "round": round_num,
                "timestamp": datetime.now().isoformat(),
                "config": {
                    "batch_size": self.config.batch_size,
                    "learning_rate": self.config.learning_rate,
                    "epochs_per_round": self.config.epochs_per_round,
                }
            }
            
            # Upload to IPFS
            model_hash = await self.ipfs_client.upload_json(model_data)
            self.logger.info(f"Model saved to IPFS: {model_hash}")
            
            return model_hash
            
        except Exception as e:
            self.logger.error(f"Failed to save model to IPFS: {e}")
            raise
    
    async def publish_model_to_registry(self, model_hash: str, round_num: int, metrics: Dict[str, float]) -> None:
        """Publish model to on-chain registry"""
        try:
            # Create model metadata
            metadata = {
                "name": f"{self.config.model_name}_round_{round_num}",
                "description": f"Federated learning model - Round {round_num}",
                "modelType": "classification",
                "framework": "pytorch",
                "modelSize": len(model_hash),  # Approximate size
                "parameters": sum(p.numel() for p in self.global_model.parameters()),
                "accuracy": metrics.get("accuracy", 0.0),
                "loss": metrics.get("loss", 0.0),
                "round": round_num,
                "timestamp": datetime.now().isoformat(),
                "trainingData": self.config.dataset_name,
                "license": "MIT"
            }
            
            # Upload metadata to IPFS
            metadata_hash = await self.ipfs_client.upload_json(metadata)
            
            # Publish to model registry (this would integrate with the smart contract)
            # For now, just log the information
            self.logger.info(f"Model published - Hash: {model_hash}, Metadata: {metadata_hash}")
            self.logger.info(f"Metrics: {metrics}")
            
        except Exception as e:
            self.logger.error(f"Failed to publish model to registry: {e}")
            raise
    
    def on_fit_round_end(self, server_round: int, results: List[fl.server.client_proxy.ClientProxy], failures: List[fl.server.client_proxy.ClientProxy]) -> None:
        """Callback when fit round ends"""
        self.logger.info(f"Round {server_round} fit completed")
        self.logger.info(f"Successful clients: {len(results)}")
        self.logger.info(f"Failed clients: {len(failures)}")
    
    def on_evaluate_round_end(self, server_round: int, results: List[fl.server.client_proxy.ClientProxy], failures: List[fl.server.client_proxy.ClientProxy]) -> None:
        """Callback when evaluate round ends"""
        self.logger.info(f"Round {server_round} evaluate completed")
        
        # Calculate average metrics
        if results:
            total_loss = 0.0
            total_accuracy = 0.0
            num_clients = len(results)
            
            for client_proxy in results:
                # In a real implementation, you would get the actual metrics from the client
                # For now, we'll use placeholder values
                total_loss += 0.1  # Placeholder
                total_accuracy += 0.9  # Placeholder
            
            avg_loss = total_loss / num_clients
            avg_accuracy = total_accuracy / num_clients
            
            metrics = {
                "loss": avg_loss,
                "accuracy": avg_accuracy,
                "round": server_round
            }
            
            self.training_history["rounds"].append(server_round)
            self.training_history["metrics"].append(metrics)
            
            self.logger.info(f"Round {server_round} metrics: {metrics}")
    
    async def run_federated_learning(self) -> None:
        """Run the federated learning process"""
        self.logger.info("Starting federated learning...")
        
        # Create strategy
        strategy = self.create_strategy()
        
        # Create server config
        server_config = ServerConfig(num_rounds=self.config.num_rounds)
        
        # Start Flower server
        fl.server.start_server(
            server_address="0.0.0.0:8080",
            config=server_config,
            strategy=strategy,
        )
        
        self.logger.info("Federated learning completed")
        
        # Save final model
        final_model_hash = await self.save_model_to_ipfs(self.global_model, self.config.num_rounds)
        
        # Publish final model
        final_metrics = self.training_history["metrics"][-1] if self.training_history["metrics"] else {}
        await self.publish_model_to_registry(final_model_hash, self.config.num_rounds, final_metrics)
        
        # Save training history
        await self.save_training_history()
    
    async def save_training_history(self) -> None:
        """Save training history to IPFS"""
        try:
            history_hash = await self.ipfs_client.upload_json(self.training_history)
            self.logger.info(f"Training history saved to IPFS: {history_hash}")
        except Exception as e:
            self.logger.error(f"Failed to save training history: {e}")

async def main():
    """Main function"""
    # Load configuration
    config = FederatedConfig(
        num_rounds=int(os.getenv("NUM_ROUNDS", "10")),
        min_fit_clients=int(os.getenv("MIN_FIT_CLIENTS", "2")),
        min_evaluate_clients=int(os.getenv("MIN_EVALUATE_CLIENTS", "2")),
        min_available_clients=int(os.getenv("MIN_AVAILABLE_CLIENTS", "2")),
        model_name=os.getenv("MODEL_NAME", "simple_cnn"),
        dataset_name=os.getenv("DATASET_NAME", "mnist"),
        batch_size=int(os.getenv("BATCH_SIZE", "32")),
        learning_rate=float(os.getenv("LEARNING_RATE", "0.01")),
        epochs_per_round=int(os.getenv("EPOCHS_PER_ROUND", "1")),
        ipfs_gateway=os.getenv("IPFS_GATEWAY", "https://ipfs.io/ipfs/"),
        nft_storage_token=os.getenv("NFT_STORAGE_TOKEN")
    )
    
    # Create coordinator
    coordinator = FederatedCoordinator(config)
    
    # Run federated learning
    await coordinator.run_federated_learning()

if __name__ == "__main__":
    asyncio.run(main())
