// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "./interfaces/IDuckToken.sol";
import "./ComputeRegistry.sol";
import "./ModelRegistry.sol";

/**
 * @title EscrowEngine
 * @notice Manages job creation, escrow payments, result submission, and dispute resolution
 * @dev Handles the complete lifecycle of AI inference jobs with verifiable execution
 */
contract EscrowEngine is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    using ECDSA for bytes32;

    // Events
    event JobCreated(
        uint256 indexed jobId,
        address indexed buyer,
        uint256 indexed modelId,
        uint256 providerId,
        uint256 payment,
        uint256 challengeWindow,
        string inputData
    );
    event JobAccepted(
        uint256 indexed jobId,
        address indexed provider,
        uint256 acceptedAt
    );
    event ResultSubmitted(
        uint256 indexed jobId,
        address indexed provider,
        string resultHash,
        bytes signature,
        uint256 submittedAt
    );
    event JobCompleted(
        uint256 indexed jobId,
        address indexed provider,
        uint256 payment,
        uint256 completedAt
    );
    event ChallengeSubmitted(
        uint256 indexed jobId,
        address indexed challenger,
        string reason,
        uint256 submittedAt
    );
    event DisputeResolved(
        uint256 indexed jobId,
        bool providerWon,
        uint256 resolvedAt
    );
    event JobCancelled(
        uint256 indexed jobId,
        address indexed buyer,
        uint256 refundAmount
    );

    // Structs
    struct Job {
        address buyer;
        uint256 modelId;
        uint256 providerId;
        uint256 payment;
        uint256 challengeWindow;
        uint256 createdAt;
        uint256 acceptedAt;
        uint256 completedAt;
        string inputData;
        string resultHash;
        bytes resultSignature;
        address provider;
        JobStatus status;
        uint256 challengeDeadline;
        address challenger;
        string challengeReason;
    }

    enum JobStatus {
        Created,
        Accepted,
        Completed,
        Challenged,
        Disputed,
        Cancelled
    }

    // State variables
    IDuckToken public immutable duckToken;
    ComputeRegistry public immutable computeRegistry;
    ModelRegistry public immutable modelRegistry;
    
    uint256 public challengeReward; // Reward for successful challenges
    uint256 public disputeResolutionTime; // Time for dispute resolution
    
    Counters.Counter private _jobIds;
    mapping(uint256 => Job) public jobs;
    mapping(address => uint256[]) public jobsByBuyer;
    mapping(address => uint256[]) public jobsByProvider;

    // Modifiers
    modifier onlyJobBuyer(uint256 jobId) {
        require(jobs[jobId].buyer == msg.sender, "Not the job buyer");
        _;
    }

    modifier onlyJobProvider(uint256 jobId) {
        require(jobs[jobId].provider == msg.sender, "Not the job provider");
        _;
    }

    modifier onlyActiveJob(uint256 jobId) {
        require(jobs[jobId].status != JobStatus.Cancelled, "Job is cancelled");
        _;
    }

    modifier validJobId(uint256 jobId) {
        require(jobId > 0 && jobId <= _jobIds.current(), "Invalid job ID");
        _;
    }

    /**
     * @notice Constructor
     * @param _duckToken Address of the DUCK token contract
     * @param _computeRegistry Address of the ComputeRegistry contract
     * @param _modelRegistry Address of the ModelRegistry contract
     * @param _challengeReward Reward for successful challenges
     * @param _disputeResolutionTime Time for dispute resolution
     */
    constructor(
        address _duckToken,
        address _computeRegistry,
        address _modelRegistry,
        uint256 _challengeReward,
        uint256 _disputeResolutionTime
    ) Ownable(msg.sender) {
        require(_duckToken != address(0), "Invalid token address");
        require(_computeRegistry != address(0), "Invalid compute registry");
        require(_modelRegistry != address(0), "Invalid model registry");
        
        duckToken = IDuckToken(_duckToken);
        computeRegistry = ComputeRegistry(_computeRegistry);
        modelRegistry = ModelRegistry(_modelRegistry);
        challengeReward = _challengeReward;
        disputeResolutionTime = _disputeResolutionTime;
    }

    /**
     * @notice Create a new inference job
     * @param modelId ID of the model to use
     * @param providerId ID of the provider to assign
     * @param payment Payment amount in DUCK tokens
     * @param challengeWindow Challenge window duration in seconds
     * @param inputData IPFS hash of input data
     */
    function createJob(
        uint256 modelId,
        uint256 providerId,
        uint256 payment,
        uint256 challengeWindow,
        string calldata inputData
    ) external nonReentrant {
        require(payment > 0, "Payment must be greater than 0");
        require(challengeWindow > 0, "Challenge window must be greater than 0");
        require(bytes(inputData).length > 0, "Input data cannot be empty");

        // Verify model exists and is active
        ModelRegistry.Model memory model = modelRegistry.getModel(modelId);
        require(model.isActive, "Model not active");

        // Verify provider exists and is active
        ComputeRegistry.Provider memory provider = computeRegistry.getProvider(providerId);
        require(provider.isActive, "Provider not active");

        // Transfer payment from buyer to escrow
        require(
            duckToken.transferFrom(msg.sender, address(this), payment),
            "Payment transfer failed"
        );

        _jobIds.increment();
        uint256 jobId = _jobIds.current();

        jobs[jobId] = Job({
            buyer: msg.sender,
            modelId: modelId,
            providerId: providerId,
            payment: payment,
            challengeWindow: challengeWindow,
            createdAt: block.timestamp,
            acceptedAt: 0,
            completedAt: 0,
            inputData: inputData,
            resultHash: "",
            resultSignature: "",
            provider: provider.providerAddress,
            status: JobStatus.Created,
            challengeDeadline: 0,
            challenger: address(0),
            challengeReason: ""
        });

        jobsByBuyer[msg.sender].push(jobId);
        jobsByProvider[provider.providerAddress].push(jobId);

        emit JobCreated(jobId, msg.sender, modelId, providerId, payment, challengeWindow, inputData);
    }

    /**
     * @notice Accept a job by the assigned provider
     * @param jobId ID of the job to accept
     */
    function acceptJob(uint256 jobId) 
        external 
        validJobId(jobId) 
        onlyActiveJob(jobId) 
    {
        Job storage job = jobs[jobId];
        require(job.status == JobStatus.Created, "Job not in created status");
        require(job.provider == msg.sender, "Not the assigned provider");

        job.status = JobStatus.Accepted;
        job.acceptedAt = block.timestamp;

        emit JobAccepted(jobId, msg.sender, job.acceptedAt);
    }

    /**
     * @notice Submit job result with signature
     * @param jobId ID of the job
     * @param resultHash IPFS hash of the result
     * @param signature Provider's signature of the result
     */
    function submitResult(
        uint256 jobId,
        string calldata resultHash,
        bytes calldata signature
    ) external validJobId(jobId) onlyActiveJob(jobId) {
        Job storage job = jobs[jobId];
        require(job.status == JobStatus.Accepted, "Job not accepted");
        require(job.provider == msg.sender, "Not the job provider");
        require(bytes(resultHash).length > 0, "Result hash cannot be empty");

        // Verify signature
        bytes32 messageHash = keccak256(abi.encodePacked(jobId, resultHash, block.chainid));
        bytes32 ethSignedMessageHash = messageHash.toEthSignedMessageHash();
        address signer = ethSignedMessageHash.recover(signature);
        require(signer == msg.sender, "Invalid signature");

        job.resultHash = resultHash;
        job.resultSignature = signature;
        job.status = JobStatus.Completed;
        job.completedAt = block.timestamp;
        job.challengeDeadline = block.timestamp + job.challengeWindow;

        emit ResultSubmitted(jobId, msg.sender, resultHash, signature, job.completedAt);
    }

    /**
     * @notice Complete job and release payment after challenge window
     * @param jobId ID of the job to complete
     */
    function completeJob(uint256 jobId) 
        external 
        validJobId(jobId) 
        onlyActiveJob(jobId) 
        nonReentrant 
    {
        Job storage job = jobs[jobId];
        require(job.status == JobStatus.Completed, "Job not completed");
        require(block.timestamp >= job.challengeDeadline, "Challenge window not expired");

        // Release payment to provider
        require(
            duckToken.transfer(job.provider, job.payment),
            "Payment transfer failed"
        );

        // Update provider stats
        computeRegistry.updateJobStats(job.providerId, true);

        emit JobCompleted(jobId, job.provider, job.payment, block.timestamp);
    }

    /**
     * @notice Challenge a job result
     * @param jobId ID of the job to challenge
     * @param reason Reason for the challenge
     */
    function challengeJob(uint256 jobId, string calldata reason) 
        external 
        validJobId(jobId) 
        onlyActiveJob(jobId) 
    {
        Job storage job = jobs[jobId];
        require(job.status == JobStatus.Completed, "Job not completed");
        require(block.timestamp < job.challengeDeadline, "Challenge window expired");
        require(job.challenger == address(0), "Job already challenged");

        job.status = JobStatus.Challenged;
        job.challenger = msg.sender;
        job.challengeReason = reason;

        emit ChallengeSubmitted(jobId, msg.sender, reason, block.timestamp);
    }

    /**
     * @notice Resolve a dispute (only owner can call this)
     * @param jobId ID of the job
     * @param providerWon Whether the provider won the dispute
     */
    function resolveDispute(uint256 jobId, bool providerWon) 
        external 
        onlyOwner 
        validJobId(jobId) 
        nonReentrant 
    {
        Job storage job = jobs[jobId];
        require(job.status == JobStatus.Challenged, "Job not challenged");

        job.status = JobStatus.Disputed;

        if (providerWon) {
            // Provider wins - release payment and slash challenger
            require(
                duckToken.transfer(job.provider, job.payment),
                "Provider payment failed"
            );
            computeRegistry.updateJobStats(job.providerId, true);
        } else {
            // Challenger wins - slash provider and reward challenger
            computeRegistry.slashProvider(job.providerId, 0); // Use default slash percentage
            computeRegistry.updateJobStats(job.providerId, false);

            // Reward challenger
            if (challengeReward > 0) {
                require(
                    duckToken.transfer(job.challenger, challengeReward),
                    "Challenger reward failed"
                );
            }
        }

        emit DisputeResolved(jobId, providerWon, block.timestamp);
    }

    /**
     * @notice Cancel a job (only buyer can cancel before acceptance)
     * @param jobId ID of the job to cancel
     */
    function cancelJob(uint256 jobId) 
        external 
        onlyJobBuyer(jobId) 
        validJobId(jobId) 
        nonReentrant 
    {
        Job storage job = jobs[jobId];
        require(job.status == JobStatus.Created, "Job cannot be cancelled");

        job.status = JobStatus.Cancelled;

        // Refund payment to buyer
        require(
            duckToken.transfer(job.buyer, job.payment),
            "Refund failed"
        );

        emit JobCancelled(jobId, job.buyer, job.payment);
    }

    /**
     * @notice Get job information
     * @param jobId ID of the job
     * @return Job struct with all information
     */
    function getJob(uint256 jobId) 
        external 
        view 
        validJobId(jobId) 
        returns (Job memory) 
    {
        return jobs[jobId];
    }

    /**
     * @notice Get jobs by buyer
     * @param buyer Address of the buyer
     * @return Array of job IDs
     */
    function getJobsByBuyer(address buyer) external view returns (uint256[] memory) {
        return jobsByBuyer[buyer];
    }

    /**
     * @notice Get jobs by provider
     * @param provider Address of the provider
     * @return Array of job IDs
     */
    function getJobsByProvider(address provider) external view returns (uint256[] memory) {
        return jobsByProvider[provider];
    }

    /**
     * @notice Get total number of jobs
     * @return Total number of jobs
     */
    function getTotalJobs() external view returns (uint256) {
        return _jobIds.current();
    }

    /**
     * @notice Update challenge reward
     * @param newChallengeReward New challenge reward amount
     */
    function updateChallengeReward(uint256 newChallengeReward) external onlyOwner {
        challengeReward = newChallengeReward;
    }

    /**
     * @notice Update dispute resolution time
     * @param newDisputeResolutionTime New dispute resolution time
     */
    function updateDisputeResolutionTime(uint256 newDisputeResolutionTime) external onlyOwner {
        disputeResolutionTime = newDisputeResolutionTime;
    }
}
