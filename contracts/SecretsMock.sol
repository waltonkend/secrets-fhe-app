// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title SecretsMock
 * @dev Mock Contract for Sepolia - Simulates FHE behavior without actual encryption
 * This contract demonstrates the same functionality as SecretsFHE but using regular data types
 * FOR DEPLOYMENT ON SEPOLIA - Demonstrates how the FHE contract works
 */
contract SecretsMock {
    // Mock message structure (simulating encrypted data)
    struct Secret {
        uint64 contentHash; // Simulates encrypted content
        uint32 keywords; // Simulates encrypted keyword bitmap
        uint16 sentiment; // Simulates encrypted sentiment (0-100)
        address author;
        uint256 timestamp;
        bool exists;
    }

    // Mock user credentials (simulating encrypted data)
    struct Credentials {
        uint16 age; // Simulates encrypted age
        uint32 loyaltyScore; // Simulates encrypted loyalty score
        bool isVerified;
    }

    // Storage
    mapping(uint256 => Secret) public secrets;
    mapping(address => Credentials) public userCredentials;
    mapping(address => uint256[]) public userSecrets;
    
    uint256 public secretCount;
    uint256 public constant MIN_AGE = 18;
    uint256 public constant MIN_LOYALTY_SCORE = 100;

    // Events
    event SecretSubmitted(uint256 indexed secretId, address indexed author, uint256 timestamp);
    event SimilarityDetected(uint256 indexed secretId1, uint256 indexed secretId2, bool similarity);
    event CredentialsVerified(address indexed user, bool ageValid, bool loyaltyValid);
    event SentimentAnalyzed(uint256[] secretIds, uint64 totalSentiment);

    /**
     * @dev Register user credentials (mock encrypted values)
     * In the real FHE version, these values would be encrypted
     */
    function registerCredentials(uint16 _age, uint32 _loyaltyScore) external {
        userCredentials[msg.sender] = Credentials({
            age: _age,
            loyaltyScore: _loyaltyScore,
            isVerified: true
        });

        // Verify credentials (simulating FHE comparison)
        bool ageValid = _age >= MIN_AGE;
        bool loyaltyValid = _loyaltyScore >= MIN_LOYALTY_SCORE;

        emit CredentialsVerified(msg.sender, ageValid, loyaltyValid);
    }

    /**
     * @dev Submit a secret message (mock encrypted data)
     * @param _contentHash Hash representing the message content
     * @param _keywords Bitmap of keywords (each bit represents a keyword)
     * @param _sentiment Sentiment score (0-100)
     */
    function submitSecret(
        uint64 _contentHash,
        uint32 _keywords,
        uint16 _sentiment
    ) external returns (uint256) {
        require(userCredentials[msg.sender].isVerified, "User not verified. Please register first.");
        require(userCredentials[msg.sender].age >= MIN_AGE, "Age requirement not met");
        require(_sentiment <= 100, "Sentiment must be between 0-100");

        uint256 secretId = secretCount++;

        secrets[secretId] = Secret({
            contentHash: _contentHash,
            keywords: _keywords,
            sentiment: _sentiment,
            author: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        userSecrets[msg.sender].push(secretId);

        emit SecretSubmitted(secretId, msg.sender, block.timestamp);

        // Check for similar secrets with the previous one
        if (secretId > 0) {
            _checkSimilarity(secretId, secretId - 1);
        }

        return secretId;
    }

    /**
     * @dev Compare two secrets for similarity (simulating encrypted comparison)
     * Uses bitwise AND to find common keywords
     */
    function _checkSimilarity(uint256 secretId1, uint256 secretId2) internal {
        require(secrets[secretId1].exists && secrets[secretId2].exists, "Secret does not exist");

        Secret storage secret1 = secrets[secretId1];
        Secret storage secret2 = secrets[secretId2];

        // Find common keywords using bitwise AND
        uint32 commonKeywords = secret1.keywords & secret2.keywords;
        
        // Secrets are similar if they have at least one common keyword
        bool hasSimilarity = commonKeywords > 0;

        emit SimilarityDetected(secretId1, secretId2, hasSimilarity);
    }

    /**
     * @dev Public function to check similarity between any two secrets
     */
    function checkSecretSimilarity(uint256 secretId1, uint256 secretId2) external {
        _checkSimilarity(secretId1, secretId2);
    }

    /**
     * @dev Check if user has minimum loyalty score
     */
    function hasMinimumLoyalty(address user) external view returns (bool) {
        require(userCredentials[user].isVerified, "User not verified");
        return userCredentials[user].loyaltyScore >= MIN_LOYALTY_SCORE;
    }

    /**
     * @dev Get all secret IDs submitted by a user
     */
    function getUserSecrets(address user) external view returns (uint256[] memory) {
        return userSecrets[user];
    }

    /**
     * @dev Get total number of secrets
     */
    function getSecretCount() external view returns (uint256) {
        return secretCount;
    }

    /**
     * @dev Get secret details (public for demo purposes)
     * In real FHE version, this data would be encrypted
     */
    function getSecret(uint256 secretId) external view returns (
        uint64 contentHash,
        uint32 keywords,
        uint16 sentiment,
        address author,
        uint256 timestamp
    ) {
        require(secrets[secretId].exists, "Secret does not exist");
        Secret storage secret = secrets[secretId];
        return (
            secret.contentHash,
            secret.keywords,
            secret.sentiment,
            secret.author,
            secret.timestamp
        );
    }

    /**
     * @dev Analyze sentiment trend across multiple secrets (simulating encrypted aggregation)
     */
    function analyzeSentimentTrend(uint256[] calldata secretIds) external returns (uint64) {
        require(secretIds.length > 0, "No secrets provided");
        
        uint64 totalSentiment = 0;
        
        for (uint256 i = 0; i < secretIds.length; i++) {
            require(secrets[secretIds[i]].exists, "Secret does not exist");
            totalSentiment += secrets[secretIds[i]].sentiment;
        }
        
        emit SentimentAnalyzed(secretIds, totalSentiment);
        return totalSentiment;
    }

    /**
     * @dev Compare user's age with threshold
     */
    function isAgeAboveThreshold(address user, uint16 threshold) external view returns (bool) {
        require(userCredentials[user].isVerified, "User not verified");
        return userCredentials[user].age >= threshold;
    }

    /**
     * @dev Get user credentials (for demo/testing purposes)
     * In real FHE version, encrypted data wouldn't be directly readable
     */
    function getUserCredentials(address user) external view returns (
        uint16 age,
        uint32 loyaltyScore,
        bool isVerified
    ) {
        Credentials storage creds = userCredentials[user];
        return (creds.age, creds.loyaltyScore, creds.isVerified);
    }

    /**
     * @dev Helper function to create keyword bitmap from keyword indices
     * Example: keywords [0, 2, 5] -> bitmap with bits 0, 2, 5 set
     */
    function createKeywordBitmap(uint8[] calldata keywordIndices) external pure returns (uint32) {
        uint32 bitmap = 0;
        for (uint256 i = 0; i < keywordIndices.length; i++) {
            require(keywordIndices[i] < 32, "Keyword index must be < 32");
            bitmap |= uint32(1 << keywordIndices[i]);
        }
        return bitmap;
    }

    /**
     * @dev Helper function to decode keyword bitmap
     * Returns array of keyword indices that are set in the bitmap
     */
    function decodeKeywordBitmap(uint32 bitmap) external pure returns (uint8[] memory) {
        // Count set bits
        uint8 count = 0;
        for (uint8 i = 0; i < 32; i++) {
            if ((bitmap & (1 << i)) != 0) {
                count++;
            }
        }

        // Create array of set indices
        uint8[] memory indices = new uint8[](count);
        uint8 index = 0;
        for (uint8 i = 0; i < 32; i++) {
            if ((bitmap & (1 << i)) != 0) {
                indices[index++] = i;
            }
        }

        return indices;
    }
}

