// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title CourseReward
 * @notice A reward system for students who complete courses.
 * @dev Owner (dosen) can set reward amounts, manage whitelist, and set deadlines.
 *      Students can claim their reward once.
 */
contract CourseReward {
    // ──────────────────────────────────────────────
    // State Variables
    // ──────────────────────────────────────────────

    /// @notice The contract owner (dosen)
    address public owner;

    /// @notice The reward amount that students receive when claiming
    uint256 public rewardAmount;

    /// @notice Deadline timestamp for claiming rewards (0 = no deadline)
    uint256 public claimDeadline;

    /// @notice Whether the whitelist is enabled
    bool public whitelistEnabled;

    /// @notice Total number of rewards claimed
    uint256 public totalClaimed;

    // ──────────────────────────────────────────────
    // Mappings
    // ──────────────────────────────────────────────

    /// @notice Tracks the reward balance for each student
    mapping(address => uint256) public rewards;

    /// @notice Tracks whether a student has already claimed
    mapping(address => bool) public hasClaimed;

    /// @notice Tracks whitelisted students
    mapping(address => bool) public whitelist;

    // ──────────────────────────────────────────────
    // Events
    // ──────────────────────────────────────────────

    /// @notice Emitted when a student claims their reward
    event RewardClaimed(address indexed student, uint256 amount);

    /// @notice Emitted when the owner changes the reward amount
    event RewardAmountChanged(uint256 oldAmount, uint256 newAmount);

    /// @notice Emitted when a student is added to or removed from the whitelist
    event StudentWhitelisted(address indexed student, bool status);

    /// @notice Emitted when the claim deadline is changed
    event DeadlineChanged(uint256 newDeadline);

    // ──────────────────────────────────────────────
    // Modifiers
    // ──────────────────────────────────────────────

    /// @notice Restricts access to the contract owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    // ──────────────────────────────────────────────
    // Constructor
    // ──────────────────────────────────────────────

    /// @notice Deploys the contract with an initial reward amount
    /// @param _rewardAmount The initial reward amount for claiming
    constructor(uint256 _rewardAmount) {
        require(_rewardAmount > 0, "Reward amount must be greater than 0");
        owner = msg.sender;
        rewardAmount = _rewardAmount;
    }

    // ──────────────────────────────────────────────
    // Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Allows a student to claim their reward (once only)
     * @dev Checks deadline and whitelist status before allowing claim
     */
    function claimReward() external {
        require(!hasClaimed[msg.sender], "Reward already claimed");

        if (claimDeadline > 0) {
            require(block.timestamp <= claimDeadline, "Claim deadline has passed");
        }

        if (whitelistEnabled) {
            require(whitelist[msg.sender], "Not whitelisted");
        }

        hasClaimed[msg.sender] = true;
        rewards[msg.sender] = rewardAmount;
        totalClaimed++;

        emit RewardClaimed(msg.sender, rewardAmount);
    }

    /**
     * @notice Sets the reward amount for future claims
     * @param _newAmount The new reward amount
     */
    function setRewardAmount(uint256 _newAmount) external onlyOwner {
        require(_newAmount > 0, "Reward amount must be greater than 0");
        uint256 oldAmount = rewardAmount;
        rewardAmount = _newAmount;
        emit RewardAmountChanged(oldAmount, _newAmount);
    }

    /**
     * @notice Sets the deadline for claiming rewards
     * @param _deadline The deadline timestamp (0 to disable)
     */
    function setClaimDeadline(uint256 _deadline) external onlyOwner {
        claimDeadline = _deadline;
        emit DeadlineChanged(_deadline);
    }

    /**
     * @notice Adds a student to the whitelist
     * @param _student The student address to whitelist
     */
    function addToWhitelist(address _student) external onlyOwner {
        require(_student != address(0), "Invalid address");
        whitelist[_student] = true;
        emit StudentWhitelisted(_student, true);
    }

    /**
     * @notice Removes a student from the whitelist
     * @param _student The student address to remove
     */
    function removeFromWhitelist(address _student) external onlyOwner {
        require(_student != address(0), "Invalid address");
        whitelist[_student] = false;
        emit StudentWhitelisted(_student, false);
    }

    /**
     * @notice Toggles the whitelist on or off
     * @param _enabled Whether the whitelist should be enabled
     */
    function setWhitelistEnabled(bool _enabled) external onlyOwner {
        whitelistEnabled = _enabled;
    }

    /**
     * @notice Returns the reward balance for a student
     * @param _student The student address to query
     * @return The student's reward balance
     */
    function getStudentReward(address _student) external view returns (uint256) {
        return rewards[_student];
    }
}
