// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title StudentAchievement
 * @notice A contract for issuing and tracking student achievement certificates.
 * @dev The deployer becomes the admin who can issue achievements to student addresses.
 */
contract StudentAchievement {
    // ──────────────────────────────────────────────
    // Structs
    // ──────────────────────────────────────────────

    struct Achievement {
        uint256 certificateId;
        string courseName;
        uint8 grade; // 0-100
        uint256 issuedAt;
    }

    // ──────────────────────────────────────────────
    // State Variables
    // ──────────────────────────────────────────────

    /// @notice The admin address that can issue achievements
    address public admin;

    /// @notice Total number of achievements ever issued
    uint256 public totalAchievements;

    /// @notice Auto-incrementing certificate ID
    uint256 public nextCertificateId;

    // ──────────────────────────────────────────────
    // Mappings
    // ──────────────────────────────────────────────

    /// @notice Maps a student address to their list of achievements
    mapping(address => Achievement[]) private studentAchievements;

    // ──────────────────────────────────────────────
    // Events
    // ──────────────────────────────────────────────

    /// @notice Emitted when a new achievement is issued to a student
    event AchievementIssued(
        address indexed student,
        uint256 certificateId,
        string courseName,
        uint8 grade
    );

    /// @notice Emitted when the admin role is transferred
    event AdminTransferred(
        address indexed oldAdmin,
        address indexed newAdmin
    );

    // ──────────────────────────────────────────────
    // Modifiers
    // ──────────────────────────────────────────────

    /// @notice Restricts access to the admin only
    modifier onlyAdmin() {
        require(msg.sender == admin, "StudentAchievement: caller is not admin");
        _;
    }

    // ──────────────────────────────────────────────
    // Constructor
    // ──────────────────────────────────────────────

    /// @notice Sets the deployer as the initial admin
    constructor() {
        admin = msg.sender;
    }

    // ──────────────────────────────────────────────
    // Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Issue an achievement certificate to a student
     * @param student The address of the student
     * @param courseName The name of the course
     * @param grade The grade (0-100)
     */
    function issueAchievement(
        address student,
        string calldata courseName,
        uint8 grade
    ) external onlyAdmin {
        require(student != address(0), "StudentAchievement: invalid student address");
        require(grade <= 100, "StudentAchievement: grade must be 0-100");
        require(bytes(courseName).length > 0, "StudentAchievement: course name cannot be empty");

        uint256 certId = nextCertificateId;
        nextCertificateId++;
        totalAchievements++;

        studentAchievements[student].push(
            Achievement({
                certificateId: certId,
                courseName: courseName,
                grade: grade,
                issuedAt: block.timestamp
            })
        );

        emit AchievementIssued(student, certId, courseName, grade);
    }

    /**
     * @notice Get all achievements for a student
     * @param student The address of the student
     * @return An array of Achievement structs
     */
    function getAchievements(
        address student
    ) external view returns (Achievement[] memory) {
        return studentAchievements[student];
    }

    /**
     * @notice Get the number of achievements a student has
     * @param student The address of the student
     * @return The count of achievements
     */
    function getAchievementCount(
        address student
    ) external view returns (uint256) {
        return studentAchievements[student].length;
    }

    /**
     * @notice Get a specific achievement by index
     * @param student The address of the student
     * @param index The index in the student's achievements array
     * @return The Achievement struct at the given index
     */
    function getAchievementById(
        address student,
        uint256 index
    ) external view returns (Achievement memory) {
        require(
            index < studentAchievements[student].length,
            "StudentAchievement: index out of bounds"
        );
        return studentAchievements[student][index];
    }

    /**
     * @notice Transfer the admin role to a new address
     * @param newAdmin The address of the new admin
     */
    function transferAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "StudentAchievement: invalid new admin address");
        address oldAdmin = admin;
        admin = newAdmin;
        emit AdminTransferred(oldAdmin, newAdmin);
    }
}
