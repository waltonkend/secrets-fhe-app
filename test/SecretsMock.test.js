import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("SecretsMock Contract", function () {
  async function deploySecretsFixture() {
    const [owner, user1, user2, user3] = await ethers.getSigners();

    const SecretsMock = await ethers.getContractFactory("SecretsMock");
    const secrets = await SecretsMock.deploy();

    return { secrets, owner, user1, user2, user3 };
  }

  describe("Deployment", function () {
    it("Should deploy with correct initial values", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      expect(await secrets.getSecretCount()).to.equal(0);
      expect(await secrets.MIN_AGE()).to.equal(18);
      expect(await secrets.MIN_LOYALTY_SCORE()).to.equal(100);
    });
  });

  describe("User Registration", function () {
    it("Should register user credentials successfully", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await expect(secrets.connect(user1).registerCredentials(25, 150))
        .to.emit(secrets, "CredentialsVerified")
        .withArgs(user1.address, true, true);

      const [age, loyalty, verified] = await secrets.getUserCredentials(user1.address);
      expect(age).to.equal(25);
      expect(loyalty).to.equal(150);
      expect(verified).to.equal(true);
    });

    it("Should emit correct verification status for invalid credentials", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await expect(secrets.connect(user1).registerCredentials(16, 50))
        .to.emit(secrets, "CredentialsVerified")
        .withArgs(user1.address, false, false);
    });

    it("Should allow updating credentials", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(20, 100);
      await secrets.connect(user1).registerCredentials(25, 200);

      const [age, loyalty] = await secrets.getUserCredentials(user1.address);
      expect(age).to.equal(25);
      expect(loyalty).to.equal(200);
    });
  });

  describe("Secret Submission", function () {
    it("Should submit a secret successfully", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);

      const contentHash = 12345n;
      const keywords = 0b1010; // Binary: bits 1 and 3 set
      const sentiment = 75;

      await expect(secrets.connect(user1).submitSecret(contentHash, keywords, sentiment))
        .to.emit(secrets, "SecretSubmitted")
        .withArgs(0, user1.address, await ethers.provider.getBlock("latest").then(b => b.timestamp + 1));

      expect(await secrets.getSecretCount()).to.equal(1);
    });

    it("Should fail if user not registered", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await expect(
        secrets.connect(user1).submitSecret(12345n, 10, 50)
      ).to.be.revertedWith("User not verified. Please register first.");
    });

    it("Should fail if user under minimum age", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(16, 150);

      await expect(
        secrets.connect(user1).submitSecret(12345n, 10, 50)
      ).to.be.revertedWith("Age requirement not met");
    });

    it("Should fail if sentiment out of range", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);

      await expect(
        secrets.connect(user1).submitSecret(12345n, 10, 101)
      ).to.be.revertedWith("Sentiment must be between 0-100");
    });

    it("Should track user secrets", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);

      await secrets.connect(user1).submitSecret(111n, 5, 60);
      await secrets.connect(user1).submitSecret(222n, 7, 70);
      await secrets.connect(user1).submitSecret(333n, 9, 80);

      const userSecrets = await secrets.getUserSecrets(user1.address);
      expect(userSecrets.length).to.equal(3);
      expect(userSecrets[0]).to.equal(0);
      expect(userSecrets[1]).to.equal(1);
      expect(userSecrets[2]).to.equal(2);
    });
  });

  describe("Similarity Detection", function () {
    it("Should detect similarity between secrets with common keywords", async function () {
      const { secrets, user1, user2 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(30, 200);

      // Binary: 1010 (bits 1 and 3)
      await secrets.connect(user1).submitSecret(111n, 0b1010, 60);
      
      // Binary: 1100 (bits 2 and 3) - shares bit 3
      const tx = await secrets.connect(user2).submitSecret(222n, 0b1100, 70);

      // Should emit similarity event for automatic check with previous secret
      await expect(tx)
        .to.emit(secrets, "SimilarityDetected")
        .withArgs(1, 0, true); // Has common keyword at bit 3
    });

    it("Should not detect similarity for secrets without common keywords", async function () {
      const { secrets, user1, user2 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(30, 200);

      // Binary: 0001 (bit 0)
      await secrets.connect(user1).submitSecret(111n, 0b0001, 60);
      
      // Binary: 0010 (bit 1) - no common bits
      const tx = await secrets.connect(user2).submitSecret(222n, 0b0010, 70);

      await expect(tx)
        .to.emit(secrets, "SimilarityDetected")
        .withArgs(1, 0, false);
    });

    it("Should allow manual similarity checking", async function () {
      const { secrets, user1, user2 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(30, 200);

      await secrets.connect(user1).submitSecret(111n, 0b0101, 60);
      await secrets.connect(user2).submitSecret(222n, 0b0110, 70);

      await expect(secrets.checkSecretSimilarity(0, 1))
        .to.emit(secrets, "SimilarityDetected")
        .withArgs(0, 1, true); // Share bit 2
    });
  });

  describe("Loyalty and Age Verification", function () {
    it("Should correctly verify minimum loyalty", async function () {
      const { secrets, user1, user2 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(30, 50);

      expect(await secrets.hasMinimumLoyalty(user1.address)).to.equal(true);
      expect(await secrets.hasMinimumLoyalty(user2.address)).to.equal(false);
    });

    it("Should correctly verify age threshold", async function () {
      const { secrets, user1, user2 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(17, 200);

      expect(await secrets.isAgeAboveThreshold(user1.address, 18)).to.equal(true);
      expect(await secrets.isAgeAboveThreshold(user1.address, 30)).to.equal(false);
      expect(await secrets.isAgeAboveThreshold(user2.address, 18)).to.equal(false);
    });

    it("Should fail verification for unregistered users", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await expect(
        secrets.hasMinimumLoyalty(user1.address)
      ).to.be.revertedWith("User not verified");

      await expect(
        secrets.isAgeAboveThreshold(user1.address, 18)
      ).to.be.revertedWith("User not verified");
    });
  });

  describe("Sentiment Analysis", function () {
    it("Should analyze sentiment trend correctly", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);

      await secrets.connect(user1).submitSecret(111n, 5, 20);
      await secrets.connect(user1).submitSecret(222n, 7, 30);
      await secrets.connect(user1).submitSecret(333n, 9, 50);

      const tx = await secrets.analyzeSentimentTrend([0, 1, 2]);
      
      await expect(tx)
        .to.emit(secrets, "SentimentAnalyzed")
        .withArgs([0, 1, 2], 100); // 20 + 30 + 50 = 100

      expect(tx).to.not.be.reverted;
    });

    it("Should fail for non-existent secrets", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user1).submitSecret(111n, 5, 20);

      await expect(
        secrets.analyzeSentimentTrend([0, 99])
      ).to.be.revertedWith("Secret does not exist");
    });

    it("Should fail for empty array", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      await expect(
        secrets.analyzeSentimentTrend([])
      ).to.be.revertedWith("No secrets provided");
    });
  });

  describe("Keyword Bitmap Helpers", function () {
    it("Should create keyword bitmap correctly", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      // Keywords at indices 0, 2, 5
      const bitmap = await secrets.createKeywordBitmap([0, 2, 5]);
      
      // Binary: 100101 = 37
      expect(bitmap).to.equal(0b100101);
    });

    it("Should decode keyword bitmap correctly", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      // Binary: 100101 (bits 0, 2, 5 set)
      const indices = await secrets.decodeKeywordBitmap(0b100101);
      
      expect(indices.length).to.equal(3);
      expect(indices[0]).to.equal(0);
      expect(indices[1]).to.equal(2);
      expect(indices[2]).to.equal(5);
    });

    it("Should handle empty bitmap", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      const indices = await secrets.decodeKeywordBitmap(0);
      expect(indices.length).to.equal(0);
    });

    it("Should fail for keyword index >= 32", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      await expect(
        secrets.createKeywordBitmap([0, 32])
      ).to.be.revertedWith("Keyword index must be < 32");
    });
  });

  describe("Get Secret Details", function () {
    it("Should retrieve secret details correctly", async function () {
      const { secrets, user1 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);

      const contentHash = 99999n;
      const keywords = 0b1111;
      const sentiment = 85;

      await secrets.connect(user1).submitSecret(contentHash, keywords, sentiment);

      const [hash, kw, sent, author, timestamp] = await secrets.getSecret(0);

      expect(hash).to.equal(contentHash);
      expect(kw).to.equal(keywords);
      expect(sent).to.equal(sentiment);
      expect(author).to.equal(user1.address);
      expect(timestamp).to.be.greaterThan(0);
    });

    it("Should fail for non-existent secret", async function () {
      const { secrets } = await loadFixture(deploySecretsFixture);

      await expect(
        secrets.getSecret(999)
      ).to.be.revertedWith("Secret does not exist");
    });
  });

  describe("Multiple Users Interaction", function () {
    it("Should handle multiple users submitting secrets", async function () {
      const { secrets, user1, user2, user3 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(30, 200);
      await secrets.connect(user3).registerCredentials(22, 120);

      await secrets.connect(user1).submitSecret(111n, 0b0001, 60);
      await secrets.connect(user2).submitSecret(222n, 0b0010, 70);
      await secrets.connect(user3).submitSecret(333n, 0b0100, 80);

      expect(await secrets.getSecretCount()).to.equal(3);

      const user1Secrets = await secrets.getUserSecrets(user1.address);
      const user2Secrets = await secrets.getUserSecrets(user2.address);
      const user3Secrets = await secrets.getUserSecrets(user3.address);

      expect(user1Secrets.length).to.equal(1);
      expect(user2Secrets.length).to.equal(1);
      expect(user3Secrets.length).to.equal(1);
    });

    it("Should maintain separate user credentials", async function () {
      const { secrets, user1, user2 } = await loadFixture(deploySecretsFixture);

      await secrets.connect(user1).registerCredentials(25, 150);
      await secrets.connect(user2).registerCredentials(30, 200);

      const [age1, loyalty1] = await secrets.getUserCredentials(user1.address);
      const [age2, loyalty2] = await secrets.getUserCredentials(user2.address);

      expect(age1).to.equal(25);
      expect(loyalty1).to.equal(150);
      expect(age2).to.equal(30);
      expect(loyalty2).to.equal(200);
    });
  });
});

