// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./interfaces/IDuckToken.sol";

/**
 * @title Reputation
 * @notice Manages provider reputations and stake slashing for failed jobs
 * @dev Tracks reputation scores and handles economic penalties
 */
contract Reputation is Ownable, ReentrancyGuard {
    // Events
    event ReputationUpdated(
        address indexed provider,
        uint256 indexed providerId,
        uint256 newReputation,
        uint256 change
    );
    event StakeSlashed(
        address indexed provider,
        uint256 indexed providerId,
        uint256 slashedAmount,
        string reason
    );
    event ReputationThresholdUpdated(uint256 newThreshold);

    // Structs
    struct ProviderReputation {
        uint256 reputation;
        uint256 totalJobsCompleted;
        uint256 totalJobsFailed;
        uint256 totalStakeSlashed;
        uint256 lastUpdated;
        bool isBlacklisted;
    }

    // State variables
    IDuckToken public immutable duckToken;
    uint256 public reputationThreshold; // Minimum reputation to participate
    uint256 public slashPercentage; // Percentage of stake to slash (basis points)
    
    mapping(address => ProviderReputation) public providerReputations;
    mapping(uint256 => address) public providerIdToAddress;

    // Modifiers
    modifier onlyValidProvider(address provider) {
        require(provider != address(0), "Invalid provider address");
        _;
    }

    /**
     * @notice Constructor
     * @param _duckToken Address of the DUCK token contract
     * @param _reputationThreshold Minimum reputation required
     * @param _slashPercentage Percentage of stake to slash (basis points)
     */
    constructor(
        address _duckToken,
        uint256 _reputationThreshold,
        uint256 _slashPercentage
    ) Ownable(msg.sender) {
        require(_duckToken != address(0), "Invalid token address");
        require(_slashPercentage <= 10000, "Invalid slash percentage");
        
        duckToken = IDuckToken(_duckToken);
        reputationThreshold = _reputationThreshold;
        slashPercentage = _slashPercentage;
    }

    /**
     * @notice Update provider reputation
     * @param providerId ID of the provider
     * @param success Whether the job was successful
     * @param reputationChange Change in reputation points
     */
    function updateReputation(
        uint256 providerId,
        bool success,
        int256 reputationChange
    ) external onlyOwner {
        address provider = providerIdToAddress[providerId];
        require(provider != address(0), "Provider not found");

        ProviderReputation storage rep = providerReputations[provider];
        
        if (success) {
            rep.totalJobsCompleted++;
            if (reputationChange > 0) {
                rep.reputation = rep.reputation + uint256(reputationChange);
            }
        } else {
            rep.totalJobsFailed++;
            if (reputationChange < 0) {
                uint256 decrease = uint256(-reputationChange);
                rep.reputation = rep.reputation > decrease ? rep.reputation - decrease : 0;
            }
        }

        rep.lastUpdated = block.timestamp;

        // Check if provider should be blacklisted
        if (rep.reputation < reputationThreshold) {
            rep.isBlacklisted = true;
        }

        emit ReputationUpdated(provider, providerId, rep.reputation, uint256(reputationChange));
    }

    /**
     * @notice Slash provider stake
     * @param providerId ID of the provider
     * @param stakeAmount Current stake amount
     * @param reason Reason for slashing
     */
    function slashStake(
        uint256 providerId,
        uint256 stakeAmount,
        string calldata reason
    ) external onlyOwner nonReentrant returns (uint256 slashedAmount) {
        address provider = providerIdToAddress[providerId];
        require(provider != address(0), "Provider not found");

        slashedAmount = (stakeAmount * slashPercentage) / 10000;
        require(slashedAmount > 0, "No stake to slash");

        // Transfer slashed tokens to owner
        require(
            duckToken.transfer(owner(), slashedAmount),
            "Stake slashing failed"
        );

        // Update reputation
        ProviderReputation storage rep = providerReputations[provider];
        rep.totalStakeSlashed += slashedAmount;
        rep.reputation = rep.reputation > 50 ? rep.reputation - 50 : 0;

        if (rep.reputation < reputationThreshold) {
            rep.isBlacklisted = true;
        }

        emit StakeSlashed(provider, providerId, slashedAmount, reason);
    }

    /**
     * @notice Register a provider
     * @param providerId ID of the provider
     * @param providerAddress Address of the provider
     */
    function registerProvider(uint256 providerId, address providerAddress) 
        external 
        onlyOwner 
        onlyValidProvider(providerAddress) 
    {
        require(providerIdToAddress[providerId] == address(0), "Provider ID already exists");
        
        providerIdToAddress[providerId] = providerAddress;
        providerReputations[providerAddress] = ProviderReputation({
            reputation: 100, // Start with 100 reputation points
            totalJobsCompleted: 0,
            totalJobsFailed: 0,
            totalStakeSlashed: 0,
            lastUpdated: block.timestamp,
            isBlacklisted: false
        });
    }

    /**
     * @notice Get provider reputation
     * @param providerAddress Address of the provider
     * @return ProviderReputation struct
     */
    function getProviderReputation(address providerAddress) 
        external 
        view 
        onlyValidProvider(providerAddress) 
        returns (ProviderReputation memory) 
    {
        return providerReputations[providerAddress];
    }

    /**
     * @notice Check if provider is eligible to participate
     * @param providerAddress Address of the provider
     * @return Whether provider is eligible
     */
    function isEligible(address providerAddress) 
        external 
        view 
        onlyValidProvider(providerAddress) 
        returns (bool) 
    {
        ProviderReputation storage rep = providerReputations[providerAddress];
        return rep.reputation >= reputationThreshold && !rep.isBlacklisted;
    }

    /**
     * @notice Update reputation threshold
     * @param newThreshold New reputation threshold
     */
    function updateReputationThreshold(uint256 newThreshold) external onlyOwner {
        reputationThreshold = newThreshold;
        emit ReputationThresholdUpdated(newThreshold);
    }

    /**
     * @notice Update slash percentage
     * @param newSlashPercentage New slash percentage (basis points)
     */
    function updateSlashPercentage(uint256 newSlashPercentage) external onlyOwner {
        require(newSlashPercentage <= 10000, "Invalid slash percentage");
        slashPercentage = newSlashPercentage;
    }

    /**
     * @notice Remove provider from blacklist
     * @param providerAddress Address of the provider
     */
    function removeFromBlacklist(address providerAddress) 
        external 
        onlyOwner 
        onlyValidProvider(providerAddress) 
    {
        ProviderReputation storage rep = providerReputations[providerAddress];
        rep.isBlacklisted = false;
    }
}
