// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "./interfaces/IDuckToken.sol";

/**
 * @title ModelRegistry
 * @notice Registry for AI models with IPFS/S3 artifact storage and DUCK token pricing
 * @dev Manages model publication, metadata, and pricing
 */
contract ModelRegistry is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;

    // Events
    event ModelPublished(
        address indexed publisher,
        uint256 indexed modelId,
        string modelName,
        uint256 price,
        string artifactHash
    );
    event ModelUpdated(
        uint256 indexed modelId,
        string modelName,
        uint256 price,
        string artifactHash
    );
    event ModelRemoved(uint256 indexed modelId);
    event ModelPurchased(
        address indexed buyer,
        uint256 indexed modelId,
        uint256 price
    );

    // Structs
    struct Model {
        address publisher;
        string modelName;
        string description;
        string artifactHash; // IPFS/S3 hash of model weights
        string metadataHash; // IPFS hash of model metadata
        uint256 price; // Price in DUCK tokens
        uint256 totalPurchases;
        uint256 totalRevenue;
        bool isActive;
        uint256 publishedAt;
        uint256 updatedAt;
        string modelType; // e.g., "classification", "generation", "embedding"
        uint256 modelSize; // Size in bytes
        string framework; // e.g., "pytorch", "tensorflow", "onnx"
    }

    // State variables
    IDuckToken public immutable duckToken;
    uint256 public platformFee; // Platform fee percentage (basis points)
    uint256 public minimumPrice;
    
    Counters.Counter private _modelIds;
    mapping(uint256 => Model) public models;
    mapping(address => uint256[]) public modelsByPublisher;
    mapping(string => uint256) public modelIdByHash; // artifactHash => modelId

    // Modifiers
    modifier onlyPublisher(uint256 modelId) {
        require(models[modelId].publisher == msg.sender, "Not the publisher");
        _;
    }

    modifier onlyActiveModel(uint256 modelId) {
        require(models[modelId].isActive, "Model not active");
        _;
    }

    modifier validModelId(uint256 modelId) {
        require(modelId > 0 && modelId <= _modelIds.current(), "Invalid model ID");
        _;
    }

    /**
     * @notice Constructor
     * @param _duckToken Address of the DUCK token contract
     * @param _platformFee Platform fee percentage (basis points)
     * @param _minimumPrice Minimum price for models
     */
    constructor(
        address _duckToken,
        uint256 _platformFee,
        uint256 _minimumPrice
    ) Ownable(msg.sender) {
        require(_duckToken != address(0), "Invalid token address");
        require(_platformFee <= 1000, "Platform fee too high"); // Max 10%
        
        duckToken = IDuckToken(_duckToken);
        platformFee = _platformFee;
        minimumPrice = _minimumPrice;
    }

    /**
     * @notice Publish a new AI model
     * @param modelName Name of the model
     * @param description Model description
     * @param artifactHash IPFS/S3 hash of model weights
     * @param metadataHash IPFS hash of model metadata
     * @param price Price in DUCK tokens
     * @param modelType Type of model
     * @param modelSize Size of model in bytes
     * @param framework Framework used
     */
    function publishModel(
        string calldata modelName,
        string calldata description,
        string calldata artifactHash,
        string calldata metadataHash,
        uint256 price,
        string calldata modelType,
        uint256 modelSize,
        string calldata framework
    ) external {
        require(bytes(modelName).length > 0, "Model name cannot be empty");
        require(bytes(artifactHash).length > 0, "Artifact hash cannot be empty");
        require(price >= minimumPrice, "Price below minimum");
        require(modelIdByHash[artifactHash] == 0, "Artifact hash already exists");

        _modelIds.increment();
        uint256 modelId = _modelIds.current();

        models[modelId] = Model({
            publisher: msg.sender,
            modelName: modelName,
            description: description,
            artifactHash: artifactHash,
            metadataHash: metadataHash,
            price: price,
            totalPurchases: 0,
            totalRevenue: 0,
            isActive: true,
            publishedAt: block.timestamp,
            updatedAt: block.timestamp,
            modelType: modelType,
            modelSize: modelSize,
            framework: framework
        });

        modelsByPublisher[msg.sender].push(modelId);
        modelIdByHash[artifactHash] = modelId;

        emit ModelPublished(msg.sender, modelId, modelName, price, artifactHash);
    }

    /**
     * @notice Update an existing model
     * @param modelId ID of the model to update
     * @param modelName New model name
     * @param description New description
     * @param artifactHash New artifact hash
     * @param metadataHash New metadata hash
     * @param price New price
     * @param modelType New model type
     * @param modelSize New model size
     * @param framework New framework
     */
    function updateModel(
        uint256 modelId,
        string calldata modelName,
        string calldata description,
        string calldata artifactHash,
        string calldata metadataHash,
        uint256 price,
        string calldata modelType,
        uint256 modelSize,
        string calldata framework
    ) external onlyPublisher(modelId) onlyActiveModel(modelId) {
        require(bytes(modelName).length > 0, "Model name cannot be empty");
        require(bytes(artifactHash).length > 0, "Artifact hash cannot be empty");
        require(price >= minimumPrice, "Price below minimum");

        // Check if new artifact hash is unique (unless it's the same)
        if (keccak256(bytes(artifactHash)) != keccak256(bytes(models[modelId].artifactHash))) {
            require(modelIdByHash[artifactHash] == 0, "Artifact hash already exists");
            modelIdByHash[models[modelId].artifactHash] = 0; // Remove old mapping
            modelIdByHash[artifactHash] = modelId; // Add new mapping
        }

        Model storage model = models[modelId];
        model.modelName = modelName;
        model.description = description;
        model.artifactHash = artifactHash;
        model.metadataHash = metadataHash;
        model.price = price;
        model.modelType = modelType;
        model.modelSize = modelSize;
        model.framework = framework;
        model.updatedAt = block.timestamp;

        emit ModelUpdated(modelId, modelName, price, artifactHash);
    }

    /**
     * @notice Remove a model from the registry
     * @param modelId ID of the model to remove
     */
    function removeModel(uint256 modelId) 
        external 
        onlyPublisher(modelId) 
        onlyActiveModel(modelId) 
    {
        models[modelId].isActive = false;
        modelIdByHash[models[modelId].artifactHash] = 0;

        emit ModelRemoved(modelId);
    }

    /**
     * @notice Purchase access to a model
     * @param modelId ID of the model to purchase
     */
    function purchaseModel(uint256 modelId) 
        external 
        validModelId(modelId) 
        onlyActiveModel(modelId) 
        nonReentrant 
    {
        Model storage model = models[modelId];
        require(model.publisher != msg.sender, "Cannot purchase own model");

        // Calculate fees
        uint256 platformFeeAmount = (model.price * platformFee) / 10000;
        uint256 publisherAmount = model.price - platformFeeAmount;

        // Transfer DUCK tokens from buyer to contract
        require(
            duckToken.transferFrom(msg.sender, address(this), model.price),
            "Token transfer failed"
        );

        // Transfer platform fee to owner
        if (platformFeeAmount > 0) {
            require(
                duckToken.transfer(owner(), platformFeeAmount),
                "Platform fee transfer failed"
            );
        }

        // Transfer remaining amount to publisher
        require(
            duckToken.transfer(model.publisher, publisherAmount),
            "Publisher payment failed"
        );

        // Update model statistics
        model.totalPurchases++;
        model.totalRevenue += model.price;

        emit ModelPurchased(msg.sender, modelId, model.price);
    }

    /**
     * @notice Get model information
     * @param modelId ID of the model
     * @return Model struct with all information
     */
    function getModel(uint256 modelId) 
        external 
        view 
        validModelId(modelId) 
        returns (Model memory) 
    {
        return models[modelId];
    }

    /**
     * @notice Get model ID by artifact hash
     * @param artifactHash IPFS/S3 hash of model weights
     * @return Model ID (0 if not found)
     */
    function getModelIdByHash(string calldata artifactHash) external view returns (uint256) {
        return modelIdByHash[artifactHash];
    }

    /**
     * @notice Get models by publisher
     * @param publisher Address of the publisher
     * @return Array of model IDs published by the address
     */
    function getModelsByPublisher(address publisher) external view returns (uint256[] memory) {
        return modelsByPublisher[publisher];
    }

    /**
     * @notice Get total number of models
     * @return Total number of published models
     */
    function getTotalModels() external view returns (uint256) {
        return _modelIds.current();
    }

    /**
     * @notice Get active models with filters
     * @param modelType Filter by model type (empty string for all)
     * @param maxPrice Maximum price filter (0 for no limit)
     * @param minSize Minimum model size (0 for no limit)
     * @return Array of model IDs that meet the criteria
     */
    function getActiveModels(
        string calldata modelType,
        uint256 maxPrice,
        uint256 minSize
    ) external view returns (uint256[] memory) {
        uint256 totalModels = _modelIds.current();
        uint256[] memory tempModels = new uint256[](totalModels);
        uint256 count = 0;

        for (uint256 i = 1; i <= totalModels; i++) {
            if (!models[i].isActive) continue;
            
            bool typeMatch = bytes(modelType).length == 0 || 
                           keccak256(bytes(models[i].modelType)) == keccak256(bytes(modelType));
            bool priceMatch = maxPrice == 0 || models[i].price <= maxPrice;
            bool sizeMatch = minSize == 0 || models[i].modelSize >= minSize;

            if (typeMatch && priceMatch && sizeMatch) {
                tempModels[count] = i;
                count++;
            }
        }

        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = tempModels[i];
        }

        return result;
    }

    /**
     * @notice Update platform fee
     * @param newPlatformFee New platform fee percentage (basis points)
     */
    function updatePlatformFee(uint256 newPlatformFee) external onlyOwner {
        require(newPlatformFee <= 1000, "Platform fee too high");
        platformFee = newPlatformFee;
    }

    /**
     * @notice Update minimum price
     * @param newMinimumPrice New minimum price for models
     */
    function updateMinimumPrice(uint256 newMinimumPrice) external onlyOwner {
        minimumPrice = newMinimumPrice;
    }
}
