// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "./interfaces/IDuckToken.sol";

/**
 * @title ComputeRegistry
 * @notice Registry for compute providers with DUCK token staking
 * @dev Manages provider registration, staking, and capacity tracking
 */
contract ComputeRegistry is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;

    // Events
    event ProviderRegistered(address indexed provider, uint256 indexed providerId, uint256 stakeAmount);
    event ProviderUnregistered(address indexed provider, uint256 indexed providerId);
    event StakeUpdated(address indexed provider, uint256 indexed providerId, uint256 newStakeAmount);
    event CapacityUpdated(address indexed provider, uint256 indexed providerId, uint256 newCapacity);
    event ProviderSlashed(address indexed provider, uint256 indexed providerId, uint256 slashedAmount);

    // Structs
    struct Provider {
        address providerAddress;
        uint256 stakeAmount;
        uint256 capacity; // Compute capacity in FLOPs
        string metadata; // IPFS hash of provider metadata
        bool isActive;
        uint256 reputation;
        uint256 totalJobsCompleted;
        uint256 totalJobsFailed;
        uint256 registeredAt;
    }

    // State variables
    IDuckToken public immutable duckToken;
    uint256 public minimumStake;
    uint256 public slashPercentage; // Percentage of stake to slash (basis points)
    
    Counters.Counter private _providerIds;
    mapping(uint256 => Provider) public providers;
    mapping(address => uint256) public providerIdByAddress;
    mapping(uint256 => address) public providerAddressById;

    // Modifiers
    modifier onlyProvider(uint256 providerId) {
        require(providers[providerId].providerAddress == msg.sender, "Not the provider");
        _;
    }

    modifier onlyActiveProvider(uint256 providerId) {
        require(providers[providerId].isActive, "Provider not active");
        _;
    }

    modifier validProviderId(uint256 providerId) {
        require(providerId > 0 && providerId <= _providerIds.current(), "Invalid provider ID");
        _;
    }

    /**
     * @notice Constructor
     * @param _duckToken Address of the DUCK token contract
     * @param _minimumStake Minimum stake amount required for registration
     * @param _slashPercentage Percentage of stake to slash (basis points)
     */
    constructor(
        address _duckToken,
        uint256 _minimumStake,
        uint256 _slashPercentage
    ) Ownable(msg.sender) {
        require(_duckToken != address(0), "Invalid token address");
        require(_slashPercentage <= 10000, "Invalid slash percentage");
        
        duckToken = IDuckToken(_duckToken);
        minimumStake = _minimumStake;
        slashPercentage = _slashPercentage;
    }

    /**
     * @notice Register as a compute provider
     * @param stakeAmount Amount of DUCK tokens to stake
     * @param capacity Compute capacity in FLOPs
     * @param metadata IPFS hash of provider metadata
     */
    function registerProvider(
        uint256 stakeAmount,
        uint256 capacity,
        string calldata metadata
    ) external nonReentrant {
        require(stakeAmount >= minimumStake, "Insufficient stake amount");
        require(capacity > 0, "Capacity must be greater than 0");
        require(bytes(metadata).length > 0, "Metadata cannot be empty");
        require(providerIdByAddress[msg.sender] == 0, "Provider already registered");

        // Transfer DUCK tokens from provider to this contract
        require(
            duckToken.transferFrom(msg.sender, address(this), stakeAmount),
            "Token transfer failed"
        );

        _providerIds.increment();
        uint256 providerId = _providerIds.current();

        providers[providerId] = Provider({
            providerAddress: msg.sender,
            stakeAmount: stakeAmount,
            capacity: capacity,
            metadata: metadata,
            isActive: true,
            reputation: 100, // Start with 100 reputation points
            totalJobsCompleted: 0,
            totalJobsFailed: 0,
            registeredAt: block.timestamp
        });

        providerIdByAddress[msg.sender] = providerId;
        providerAddressById[providerId] = msg.sender;

        emit ProviderRegistered(msg.sender, providerId, stakeAmount);
    }

    /**
     * @notice Unregister as a compute provider
     * @param providerId ID of the provider to unregister
     */
    function unregisterProvider(uint256 providerId) 
        external 
        onlyProvider(providerId) 
        onlyActiveProvider(providerId) 
        nonReentrant 
    {
        Provider storage provider = providers[providerId];
        provider.isActive = false;

        // Return staked tokens to provider
        require(
            duckToken.transfer(provider.providerAddress, provider.stakeAmount),
            "Token transfer failed"
        );

        emit ProviderUnregistered(provider.providerAddress, providerId);
    }

    /**
     * @notice Update provider stake amount
     * @param providerId ID of the provider
     * @param newStakeAmount New stake amount
     */
    function updateStake(uint256 providerId, uint256 newStakeAmount) 
        external 
        onlyProvider(providerId) 
        onlyActiveProvider(providerId) 
        nonReentrant 
    {
        require(newStakeAmount >= minimumStake, "Insufficient stake amount");
        
        Provider storage provider = providers[providerId];
        uint256 currentStake = provider.stakeAmount;

        if (newStakeAmount > currentStake) {
            // Provider wants to increase stake
            uint256 additionalStake = newStakeAmount - currentStake;
            require(
                duckToken.transferFrom(msg.sender, address(this), additionalStake),
                "Token transfer failed"
            );
        } else if (newStakeAmount < currentStake) {
            // Provider wants to decrease stake
            uint256 decreaseAmount = currentStake - newStakeAmount;
            require(
                duckToken.transfer(provider.providerAddress, decreaseAmount),
                "Token transfer failed"
            );
        }

        provider.stakeAmount = newStakeAmount;
        emit StakeUpdated(provider.providerAddress, providerId, newStakeAmount);
    }

    /**
     * @notice Update provider capacity
     * @param providerId ID of the provider
     * @param newCapacity New compute capacity
     */
    function updateCapacity(uint256 providerId, uint256 newCapacity) 
        external 
        onlyProvider(providerId) 
        onlyActiveProvider(providerId) 
    {
        require(newCapacity > 0, "Capacity must be greater than 0");
        
        providers[providerId].capacity = newCapacity;
        emit CapacityUpdated(providers[providerId].providerAddress, providerId, newCapacity);
    }

    /**
     * @notice Update provider metadata
     * @param providerId ID of the provider
     * @param newMetadata New IPFS hash of provider metadata
     */
    function updateMetadata(uint256 providerId, string calldata newMetadata) 
        external 
        onlyProvider(providerId) 
        onlyActiveProvider(providerId) 
    {
        require(bytes(newMetadata).length > 0, "Metadata cannot be empty");
        providers[providerId].metadata = newMetadata;
    }

    /**
     * @notice Slash provider stake for failed jobs or disputes
     * @param providerId ID of the provider to slash
     * @param slashAmount Amount to slash (if 0, uses default percentage)
     */
    function slashProvider(uint256 providerId, uint256 slashAmount) 
        external 
        onlyOwner 
        validProviderId(providerId) 
        nonReentrant 
    {
        Provider storage provider = providers[providerId];
        require(provider.isActive, "Provider not active");

        uint256 amountToSlash = slashAmount;
        if (slashAmount == 0) {
            amountToSlash = (provider.stakeAmount * slashPercentage) / 10000;
        }
        require(amountToSlash <= provider.stakeAmount, "Slash amount exceeds stake");

        provider.stakeAmount -= amountToSlash;
        provider.reputation = provider.reputation > 10 ? provider.reputation - 10 : 0;
        provider.totalJobsFailed++;

        // Transfer slashed tokens to owner (could be treasury or burn)
        require(
            duckToken.transfer(owner(), amountToSlash),
            "Token transfer failed"
        );

        emit ProviderSlashed(provider.providerAddress, providerId, amountToSlash);
    }

    /**
     * @notice Update provider job statistics
     * @param providerId ID of the provider
     * @param success Whether the job was successful
     */
    function updateJobStats(uint256 providerId, bool success) 
        external 
        onlyOwner 
        validProviderId(providerId) 
    {
        Provider storage provider = providers[providerId];
        
        if (success) {
            provider.totalJobsCompleted++;
            provider.reputation = provider.reputation < 1000 ? provider.reputation + 1 : 1000;
        } else {
            provider.totalJobsFailed++;
            provider.reputation = provider.reputation > 1 ? provider.reputation - 1 : 0;
        }
    }

    /**
     * @notice Get provider information
     * @param providerId ID of the provider
     * @return Provider struct with all information
     */
    function getProvider(uint256 providerId) 
        external 
        view 
        validProviderId(providerId) 
        returns (Provider memory) 
    {
        return providers[providerId];
    }

    /**
     * @notice Get provider ID by address
     * @param providerAddress Address of the provider
     * @return Provider ID (0 if not registered)
     */
    function getProviderId(address providerAddress) external view returns (uint256) {
        return providerIdByAddress[providerAddress];
    }

    /**
     * @notice Get total number of providers
     * @return Total number of registered providers
     */
    function getTotalProviders() external view returns (uint256) {
        return _providerIds.current();
    }

    /**
     * @notice Get active providers with minimum capacity
     * @param minCapacity Minimum capacity required
     * @return Array of provider IDs that meet the criteria
     */
    function getActiveProviders(uint256 minCapacity) external view returns (uint256[] memory) {
        uint256 totalProviders = _providerIds.current();
        uint256[] memory tempProviders = new uint256[](totalProviders);
        uint256 count = 0;

        for (uint256 i = 1; i <= totalProviders; i++) {
            if (providers[i].isActive && providers[i].capacity >= minCapacity) {
                tempProviders[count] = i;
                count++;
            }
        }

        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = tempProviders[i];
        }

        return result;
    }

    /**
     * @notice Update minimum stake requirement
     * @param newMinimumStake New minimum stake amount
     */
    function updateMinimumStake(uint256 newMinimumStake) external onlyOwner {
        minimumStake = newMinimumStake;
    }

    /**
     * @notice Update slash percentage
     * @param newSlashPercentage New slash percentage (basis points)
     */
    function updateSlashPercentage(uint256 newSlashPercentage) external onlyOwner {
        require(newSlashPercentage <= 10000, "Invalid slash percentage");
        slashPercentage = newSlashPercentage;
    }
}
