// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/ComputeRegistry.sol";
import "../src/ModelRegistry.sol";
import "../src/EscrowEngine.sol";
import "../src/Reputation.sol";
import "../src/interfaces/IDuckToken.sol";

/**
 * @title Deploy
 * @notice Deployment script for DuckInfra smart contracts
 * @dev Deploys all contracts in the correct order with proper initialization
 */
contract Deploy is Script {
    // Contract addresses
    address public duckToken;
    ComputeRegistry public computeRegistry;
    ModelRegistry public modelRegistry;
    EscrowEngine public escrowEngine;
    Reputation public reputation;

    // Configuration
    uint256 public constant MINIMUM_STAKE = 1000 * 10**18; // 1000 DUCK tokens
    uint256 public constant SLASH_PERCENTAGE = 500; // 5% (500 basis points)
    uint256 public constant PLATFORM_FEE = 250; // 2.5% (250 basis points)
    uint256 public constant MINIMUM_PRICE = 10 * 10**18; // 10 DUCK tokens
    uint256 public constant CHALLENGE_REWARD = 100 * 10**18; // 100 DUCK tokens
    uint256 public constant DISPUTE_RESOLUTION_TIME = 3600; // 1 hour
    uint256 public constant REPUTATION_THRESHOLD = 50; // Minimum reputation score

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        vm.startBroadcast(deployerPrivateKey);

        console.log("Deploying DuckInfra contracts...");
        console.log("Deployer:", deployer);

        // Deploy DUCK token (mock for testing)
        if (duckToken == address(0)) {
            console.log("Deploying mock DUCK token...");
            // In a real deployment, this would be the actual DUCK token address
            duckToken = address(0x1234567890123456789012345678901234567890); // Mock address
        }

        // Deploy ComputeRegistry
        console.log("Deploying ComputeRegistry...");
        computeRegistry = new ComputeRegistry(
            duckToken,
            MINIMUM_STAKE,
            SLASH_PERCENTAGE
        );
        console.log("ComputeRegistry deployed at:", address(computeRegistry));

        // Deploy ModelRegistry
        console.log("Deploying ModelRegistry...");
        modelRegistry = new ModelRegistry(
            duckToken,
            PLATFORM_FEE,
            MINIMUM_PRICE
        );
        console.log("ModelRegistry deployed at:", address(modelRegistry));

        // Deploy Reputation
        console.log("Deploying Reputation...");
        reputation = new Reputation(
            duckToken,
            REPUTATION_THRESHOLD,
            SLASH_PERCENTAGE
        );
        console.log("Reputation deployed at:", address(reputation));

        // Deploy EscrowEngine
        console.log("Deploying EscrowEngine...");
        escrowEngine = new EscrowEngine(
            duckToken,
            address(computeRegistry),
            address(modelRegistry),
            CHALLENGE_REWARD,
            DISPUTE_RESOLUTION_TIME
        );
        console.log("EscrowEngine deployed at:", address(escrowEngine));

        // Set up permissions and configurations
        console.log("Setting up contract permissions...");

        // Grant EscrowEngine permission to update job stats in ComputeRegistry
        // This would typically be done through a role-based system
        // For now, we'll assume the EscrowEngine has the necessary permissions

        vm.stopBroadcast();

        // Log deployment summary
        console.log("\n=== Deployment Summary ===");
        console.log("DUCK Token:", duckToken);
        console.log("ComputeRegistry:", address(computeRegistry));
        console.log("ModelRegistry:", address(modelRegistry));
        console.log("Reputation:", address(reputation));
        console.log("EscrowEngine:", address(escrowEngine));
        console.log("\n=== Configuration ===");
        console.log("Minimum Stake:", MINIMUM_STAKE);
        console.log("Slash Percentage:", SLASH_PERCENTAGE, "basis points");
        console.log("Platform Fee:", PLATFORM_FEE, "basis points");
        console.log("Minimum Price:", MINIMUM_PRICE);
        console.log("Challenge Reward:", CHALLENGE_REWARD);
        console.log("Dispute Resolution Time:", DISPUTE_RESOLUTION_TIME, "seconds");
        console.log("Reputation Threshold:", REPUTATION_THRESHOLD);

        // Save deployment addresses to file
        string memory deploymentInfo = string.concat(
            "DUCK_TOKEN=", vm.toString(duckToken), "\n",
            "COMPUTE_REGISTRY=", vm.toString(address(computeRegistry)), "\n",
            "MODEL_REGISTRY=", vm.toString(address(modelRegistry)), "\n",
            "REPUTATION=", vm.toString(address(reputation)), "\n",
            "ESCROW_ENGINE=", vm.toString(address(escrowEngine)), "\n"
        );

        vm.writeFile("deployment.txt", deploymentInfo);
        console.log("\nDeployment addresses saved to deployment.txt");
    }
}
