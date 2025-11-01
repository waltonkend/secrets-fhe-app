'use client';

import { useState, useCallback } from 'react';
import { getContract, createContentHash, createKeywordBitmap, decodeKeywordBitmap } from '@/lib/contract';

export interface Secret {
  id: number;
  contentHash: string;
  keywords: number[];
  sentiment: number;
  author: string;
  timestamp: number;
}

export interface UserCredentials {
  age: number;
  loyaltyScore: number;
  isVerified: boolean;
}

export function useSecrets() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const registerUser = useCallback(async (age: number, loyaltyScore: number) => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(true);
      const tx = await contract.registerCredentials(age, loyaltyScore);
      await tx.wait();
      return true;
    } catch (err: any) {
      console.error('Error registering user:', err);
      const errorMessage = err?.message || err?.reason || 'Failed to register user';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const submitSecret = useCallback(async (
    message: string,
    keywordIndices: number[],
    sentiment: number
  ) => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(true);
      const contentHash = createContentHash(message);
      const keywords = createKeywordBitmap(keywordIndices);
      
      const tx = await contract.submitSecret(contentHash, keywords, sentiment);
      const receipt = await tx.wait();
      
      // Extract secret ID from event
      const event = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'SecretSubmitted';
        } catch {
          return false;
        }
      });
      
      if (event) {
        const parsed = contract.interface.parseLog(event);
        return Number(parsed?.args[0]);
      }
      
      return null;
    } catch (err: any) {
      console.error('Error submitting secret:', err);
      setError(err.message || 'Failed to submit secret');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getSecret = useCallback(async (secretId: number): Promise<Secret | null> => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(false);
      const [contentHash, keywords, sentiment, author, timestamp] = await contract.getSecret(secretId);
      
      return {
        id: secretId,
        contentHash: contentHash.toString(),
        keywords: decodeKeywordBitmap(Number(keywords)),
        sentiment: Number(sentiment),
        author,
        timestamp: Number(timestamp),
      };
    } catch (err: any) {
      console.error('Error getting secret:', err);
      setError(err.message || 'Failed to get secret');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getUserSecrets = useCallback(async (address: string): Promise<number[]> => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(false);
      const secretIds = await contract.getUserSecrets(address);
      return secretIds.map((id: bigint) => Number(id));
    } catch (err: any) {
      console.error('Error getting user secrets:', err);
      setError(err.message || 'Failed to get user secrets');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getSecretCount = useCallback(async (): Promise<number> => {
    try {
      const contract = await getContract(false);
      const count = await contract.getSecretCount();
      return Number(count);
    } catch (err: any) {
      console.error('Error getting secret count:', err);
      // Return 0 if contract not deployed yet
      return 0;
    }
  }, []);

  const getUserCredentials = useCallback(async (address: string): Promise<UserCredentials | null> => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(false);
      const [age, loyaltyScore, isVerified] = await contract.getUserCredentials(address);
      
      return {
        age: Number(age),
        loyaltyScore: Number(loyaltyScore),
        isVerified,
      };
    } catch (err: any) {
      console.error('Error getting user credentials:', err);
      // Return null if user not registered or contract not available
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const checkSimilarity = useCallback(async (secretId1: number, secretId2: number) => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(true);
      const tx = await contract.checkSecretSimilarity(secretId1, secretId2);
      await tx.wait();
      return true;
    } catch (err: any) {
      console.error('Error checking similarity:', err);
      setError(err.message || 'Failed to check similarity');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const analyzeSentiment = useCallback(async (secretIds: number[]) => {
    setIsLoading(true);
    setError('');
    
    try {
      const contract = await getContract(true);
      const tx = await contract.analyzeSentimentTrend(secretIds);
      const receipt = await tx.wait();
      
      // Extract sentiment from event
      const event = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'SentimentAnalyzed';
        } catch {
          return false;
        }
      });
      
      if (event) {
        const parsed = contract.interface.parseLog(event);
        return Number(parsed?.args[1]);
      }
      
      return null;
    } catch (err: any) {
      console.error('Error analyzing sentiment:', err);
      setError(err.message || 'Failed to analyze sentiment');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    registerUser,
    submitSecret,
    getSecret,
    getUserSecrets,
    getSecretCount,
    getUserCredentials,
    checkSimilarity,
    analyzeSentiment,
  };
}

