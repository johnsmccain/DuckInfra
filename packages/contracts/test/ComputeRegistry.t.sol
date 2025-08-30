// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ComputeRegistry.sol";
import "../src/interfaces/IDuckToken.sol";

contract MockDuckToken is IDuckToken {
    mapping(address => uint256) public balances;
    mapping(address => mapping(address => uint256)) public allowances;

    function transfer(address to, uint256 amount) external returns (bool) {
        require(balances[msg.sender] >= amount, "Insufficient balance");
        balances[msg.sender] -= amount;
        balances[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(allowances[from][msg.sender] >= amount, "Insufficient allowance");
        require(balances[from] >= amount, "Insufficient balance");
        allowances[from][msg.sender] -= amount;
        balances[from] -= amount;
        balances[to] += amount;
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowances[msg.sender][spender] = amount;
        return true;
    }

    function balanceOf(address account) external view returns (uint256) {
        return balances[account];
    }

    function allowance(address owner, address spender) external view returns (uint256) {
        return allowances[owner][spender];
    }

    function mint(address to, uint256 amount) external {
        balances[to] += amount;
    }

    function burn(address from, uint256 amount) external {
        require(balances[from] >= amount, "Insufficient balance");
        balances[from] -= amount;
    }
}

contract ComputeRegistryTest is Test {
    ComputeRegistry public computeRegistry;
    MockDuckToken public duckToken;
    
    address public owner;
    address public provider1;
    address public provider2;
    
    uint256 public constant MINIMUM_STAKE = 1000 * 10**18;
    uint256 public constant SLASH_PERCENTAGE = 500; // 5%

    event ProviderRegistered(address indexed provider, uint256 indexed providerId, uint256 stakeAmount);
    event ProviderUnregistered(address indexed provider, uint256 indexed providerId);
    event StakeUpdated(address indexed provider, uint256 indexed providerId, uint256 newStakeAmount);

    function setUp() public {
        owner = address(this);
        provider1 = makeAddr("provider1");
        provider2 = makeAddr("provider2");
        
        duckToken = new MockDuckToken();
        computeRegistry = new ComputeRegistry(
            address(duckToken),
            MINIMUM_STAKE,
            SLASH_PERCENTAGE
        );
        
        // Mint tokens to providers
        duckToken.mint(provider1, 10000 * 10**18);
        duckToken.mint(provider2, 10000 * 10**18);
    }

    function test_Constructor() public {
        assertEq(address(computeRegistry.duckToken()), address(duckToken));
        assertEq(computeRegistry.minimumStake(), MINIMUM_STAKE);
        assertEq(computeRegistry.slashPercentage(), SLASH_PERCENTAGE);
        assertEq(computeRegistry.owner(), owner);
    }

    function test_RegisterProvider() public {
        vm.startPrank(provider1);
        
        // Approve tokens
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        
        // Register provider
        vm.expectEmit(true, true, false, true);
        emit ProviderRegistered(provider1, 1, MINIMUM_STAKE);
        
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000, // 1M FLOPs
            "QmProvider1Metadata"
        );
        
        vm.stopPrank();
        
        // Verify registration
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(1);
        assertEq(provider.providerAddress, provider1);
        assertEq(provider.stakeAmount, MINIMUM_STAKE);
        assertEq(provider.capacity, 1000000);
        assertEq(provider.metadata, "QmProvider1Metadata");
        assertTrue(provider.isActive);
        assertEq(provider.reputation, 100);
        assertEq(provider.totalJobsCompleted, 0);
        assertEq(provider.totalJobsFailed, 0);
        
        // Verify mappings
        assertEq(computeRegistry.getProviderId(provider1), 1);
        assertEq(computeRegistry.providerAddressById(1), provider1);
        assertEq(computeRegistry.getTotalProviders(), 1);
    }

    function test_RegisterProvider_InsufficientStake() public {
        vm.startPrank(provider1);
        
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE - 1);
        
        vm.expectRevert("Insufficient stake amount");
        computeRegistry.registerProvider(
            MINIMUM_STAKE - 1,
            1000000,
            "QmProvider1Metadata"
        );
        
        vm.stopPrank();
    }

    function test_RegisterProvider_AlreadyRegistered() public {
        vm.startPrank(provider1);
        
        // First registration
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        
        // Second registration should fail
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        vm.expectRevert("Provider already registered");
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        
        vm.stopPrank();
    }

    function test_UnregisterProvider() public {
        // Register provider first
        vm.startPrank(provider1);
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        
        // Unregister
        vm.expectEmit(true, true, false, true);
        emit ProviderUnregistered(provider1, 1);
        
        computeRegistry.unregisterProvider(1);
        vm.stopPrank();
        
        // Verify unregistration
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(1);
        assertFalse(provider.isActive);
        
        // Check token balance was returned
        assertEq(duckToken.balanceOf(provider1), 10000 * 10**18);
    }

    function test_UpdateStake() public {
        vm.startPrank(provider1);
        
        // Register provider
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        
        // Increase stake
        uint256 newStake = MINIMUM_STAKE + 500 * 10**18;
        duckToken.approve(address(computeRegistry), 500 * 10**18);
        
        vm.expectEmit(true, true, false, true);
        emit StakeUpdated(provider1, 1, newStake);
        
        computeRegistry.updateStake(1, newStake);
        
        // Verify stake update
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(1);
        assertEq(provider.stakeAmount, newStake);
        
        vm.stopPrank();
    }

    function test_UpdateCapacity() public {
        vm.startPrank(provider1);
        
        // Register provider
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        
        // Update capacity
        uint256 newCapacity = 2000000;
        computeRegistry.updateCapacity(1, newCapacity);
        
        // Verify capacity update
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(1);
        assertEq(provider.capacity, newCapacity);
        
        vm.stopPrank();
    }

    function test_SlashProvider() public {
        // Register provider
        vm.startPrank(provider1);
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        vm.stopPrank();
        
        // Slash provider
        uint256 slashAmount = (MINIMUM_STAKE * SLASH_PERCENTAGE) / 10000;
        computeRegistry.slashProvider(1, 0); // Use default percentage
        
        // Verify slashing
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(1);
        assertEq(provider.stakeAmount, MINIMUM_STAKE - slashAmount);
        assertEq(provider.reputation, 90); // 100 - 10
        assertEq(provider.totalJobsFailed, 1);
        
        // Check owner received slashed tokens
        assertEq(duckToken.balanceOf(owner), slashAmount);
    }

    function test_UpdateJobStats() public {
        // Register provider
        vm.startPrank(provider1);
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        vm.stopPrank();
        
        // Update job stats - success
        computeRegistry.updateJobStats(1, true);
        
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(1);
        assertEq(provider.totalJobsCompleted, 1);
        assertEq(provider.reputation, 101);
        
        // Update job stats - failure
        computeRegistry.updateJobStats(1, false);
        
        provider = computeRegistry.getProvider(1);
        assertEq(provider.totalJobsFailed, 1);
        assertEq(provider.reputation, 100);
    }

    function test_GetActiveProviders() public {
        // Register multiple providers
        vm.startPrank(provider1);
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            1000000,
            "QmProvider1Metadata"
        );
        vm.stopPrank();
        
        vm.startPrank(provider2);
        duckToken.approve(address(computeRegistry), MINIMUM_STAKE);
        computeRegistry.registerProvider(
            MINIMUM_STAKE,
            2000000,
            "QmProvider2Metadata"
        );
        vm.stopPrank();
        
        // Get active providers with minimum capacity
        uint256[] memory activeProviders = computeRegistry.getActiveProviders(1500000);
        assertEq(activeProviders.length, 1);
        assertEq(activeProviders[0], 2); // provider2 has 2M capacity
    }

    function test_UpdateMinimumStake() public {
        uint256 newMinimumStake = 2000 * 10**18;
        computeRegistry.updateMinimumStake(newMinimumStake);
        assertEq(computeRegistry.minimumStake(), newMinimumStake);
    }

    function test_UpdateSlashPercentage() public {
        uint256 newSlashPercentage = 1000; // 10%
        computeRegistry.updateSlashPercentage(newSlashPercentage);
        assertEq(computeRegistry.slashPercentage(), newSlashPercentage);
    }

    function test_UpdateSlashPercentage_Invalid() public {
        vm.expectRevert("Invalid slash percentage");
        computeRegistry.updateSlashPercentage(10001); // > 100%
    }
}
