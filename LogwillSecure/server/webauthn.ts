import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  type GenerateRegistrationOptionsOpts,
  type GenerateAuthenticationOptionsOpts,
  type VerifyRegistrationResponseOpts,
  type VerifyAuthenticationResponseOpts,
  type RegistrationResponseJSON,
  type AuthenticationResponseJSON,
} from '@simplewebauthn/server';
import { isoUint8Array } from '@simplewebauthn/server/helpers';
import { storage } from './storage';

// WebAuthn configuration
const rpName = 'Logwill Estate Management';
// Handle both custom domain and Replit domain configuration
const customDomain = process.env.NODE_ENV === 'production' ? 'logwill.com' : null;
const replicateDomain = process.env.REPLIT_DOMAINS?.split(',')[0];

// Priority: custom domain > replit domain > localhost
const rpID = customDomain || replicateDomain || 'localhost';
// Ensure origin includes https:// for production, http:// for development
const origin = customDomain 
  ? `https://${customDomain}` 
  : replicateDomain 
    ? `https://${replicateDomain}` 
    : `http://localhost:5000`;

console.log('WebAuthn Config:', { 
  rpID, 
  origin, 
  replicateDomain,
  env: process.env.NODE_ENV 
});

export interface WebAuthnService {
  generateRegistrationOptions(userId: string, username: string): Promise<any>;
  verifyRegistration(userId: string, response: RegistrationResponseJSON): Promise<{ verified: boolean; credentialID?: string; error?: string }>;
  generateAuthenticationOptions(userId?: string): Promise<any>;
  verifyAuthentication(userId: string, response: AuthenticationResponseJSON): Promise<{ verified: boolean; error?: string }>;
  getUserCredentials(userId: string): Promise<any[]>;
  deleteCredential(userId: string, credentialId: string): Promise<boolean>;
}

class WebAuthnServiceImpl implements WebAuthnService {
  
  async generateRegistrationOptions(userId: string, username: string) {
    try {
      // Get existing credentials for this user
      const existingCredentials = await storage.getWebAuthnCredentials(userId);
      
      const options: GenerateRegistrationOptionsOpts = {
        rpName,
        rpID,
        userID: isoUint8Array.fromUTF8String(userId),
        userName: username,
        userDisplayName: username,
        // Don't prompt users for additional information about the authenticator
        attestationType: 'none',
        // Prevent users from re-registering existing authenticators
        excludeCredentials: existingCredentials.map(cred => ({
          id: cred.credentialId,
          type: 'public-key' as const,
          transports: cred.transports ? JSON.parse(cred.transports) : undefined,
        })),
        authenticatorSelection: {
          // More permissive settings for broader compatibility
          authenticatorAttachment: undefined, // Allow both platform and cross-platform
          userVerification: 'discouraged', // Less restrictive - don't require biometrics
          residentKey: 'discouraged', // Less restrictive - don't require resident keys
          requireResidentKey: false,
        },
        // Support broader range of algorithms for better device compatibility
        supportedAlgorithmIDs: [-7, -257, -8, -35, -36, -37, -38, -39],
        timeout: 300000, // 5 minutes timeout for user interaction
        extensions: {
          credProps: true, // Get credential properties info
        }
      };

      const registrationOptions = await generateRegistrationOptions(options);
      
      // Store challenge temporarily in user record
      await storage.updateUserChallenge(userId, registrationOptions.challenge);
      
      return registrationOptions;
    } catch (error) {
      console.error('Error generating registration options:', error);
      throw new Error('Failed to generate registration options');
    }
  }

  async verifyRegistration(userId: string, response: RegistrationResponseJSON) {
    try {
      const user = await storage.getUser(userId);
      if (!user?.currentChallenge) {
        return { verified: false, error: 'No challenge found for user' };
      }

      const verification: VerifyRegistrationResponseOpts = {
        response,
        expectedChallenge: user.currentChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
      };

      const verificationResponse = await verifyRegistrationResponse(verification);

      if (verificationResponse.verified && verificationResponse.registrationInfo) {
        const { credential, credentialDeviceType, credentialBackedUp } = verificationResponse.registrationInfo;
        const { id: credentialID, publicKey: credentialPublicKey, counter } = credential;

        // Save the credential  
        const credentialIdStr = credentialID;
        const publicKeyStr = Buffer.from(credentialPublicKey).toString('base64');
        
        await storage.saveWebAuthnCredential({
          userId,
          credentialId: credentialIdStr,
          credentialPublicKey: publicKeyStr,
          counter,
          deviceType: credentialDeviceType,
          backupEligible: credentialBackedUp,
          backupState: credentialBackedUp,
          transports: JSON.stringify(response.response.transports || []),
          credentialName: `${credentialDeviceType === 'multiDevice' ? 'Security Key' : 'This Device'} - ${new Date().toLocaleDateString()}`,
        });

        // Enable WebAuthn for user
        await storage.enableWebAuthn(userId);
        
        // Clear challenge
        await storage.updateUserChallenge(userId, null);

        // Log attempt
        await storage.logWebAuthnAttempt({
          userId,
          credentialId: credentialIdStr,
          attemptType: 'registration',
          isSuccessful: true,
          ipAddress: '',
          userAgent: '',
        });

        return { verified: true, credentialID: credentialIdStr };
      } else {
        // Log failed attempt
        await storage.logWebAuthnAttempt({
          userId,
          attemptType: 'registration',
          isSuccessful: false,
          failureReason: 'Verification failed',
          ipAddress: '',
          userAgent: '',
        });

        return { verified: false, error: 'Registration verification failed' };
      }
    } catch (error) {
      console.error('Error verifying registration:', error);
      return { verified: false, error: 'Registration verification error' };
    }
  }

  async generateAuthenticationOptions(userId?: string) {
    try {
      let allowCredentials: any[] = [];
      
      if (userId) {
        // Get user's credentials
        const userCredentials = await storage.getWebAuthnCredentials(userId);
        // Filter out invalid credentials first
        const validCredentials = userCredentials.filter(cred => 
          cred.credentialId && cred.credentialId.trim() !== ''
        );

        allowCredentials = validCredentials.map(cred => {
          try {
            // Handle both base64url and hex encoded credential IDs
            let credentialId;
            if (typeof cred.credentialId === 'string') {
              // Try to decode as base64url first, fall back to UTF8
              try {
                credentialId = cred.credentialId;
              } catch {
                credentialId = isoUint8Array.fromUTF8String(cred.credentialId);
              }
            } else {
              credentialId = cred.credentialId;
            }

            return {
              id: credentialId,
              type: 'public-key' as const,
              transports: cred.transports ? JSON.parse(cred.transports) : ['internal', 'hybrid'],
            };
          } catch (error) {
            console.error('Error processing credential:', error, cred);
            return null;
          }
        }).filter(Boolean);
      }

      const options: GenerateAuthenticationOptionsOpts = {
        rpID,
        allowCredentials: allowCredentials.length > 0 ? allowCredentials : undefined,
        userVerification: 'discouraged', // Most permissive setting
        timeout: 300000, // 5 minutes timeout
      };

      const authenticationOptions = await generateAuthenticationOptions(options);
      
      if (userId) {
        // Store challenge for specific user
        await storage.updateUserChallenge(userId, authenticationOptions.challenge);
      }
      
      return authenticationOptions;
    } catch (error) {
      console.error('Error generating authentication options:', error);
      throw new Error('Failed to generate authentication options');
    }
  }

  async verifyAuthentication(userId: string, response: AuthenticationResponseJSON) {
    try {
      const user = await storage.getUser(userId);
      if (!user?.currentChallenge) {
        return { verified: false, error: 'No challenge found for user' };
      }

      // Get the credential
      const credentialIdStr = response.id;
      const credential = await storage.getWebAuthnCredential(userId, credentialIdStr);
      
      if (!credential) {
        return { verified: false, error: 'Credential not found' };
      }

      const verification: VerifyAuthenticationResponseOpts = {
        response,
        expectedChallenge: user.currentChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        credential: {
          id: credential.credentialId,
          publicKey: new Uint8Array(Buffer.from(credential.credentialPublicKey, 'base64')),
          counter: credential.counter,
          transports: credential.transports ? JSON.parse(credential.transports) : undefined,
        },
      };

      const verificationResponse = await verifyAuthenticationResponse(verification);

      if (verificationResponse.verified) {
        // Update counter
        await storage.updateWebAuthnCredentialCounter(userId, credentialIdStr, verificationResponse.authenticationInfo.newCounter);
        
        // Update last used
        await storage.updateWebAuthnCredentialLastUsed(userId, credentialIdStr);
        
        // Clear challenge
        await storage.updateUserChallenge(userId, null);

        // Log successful attempt
        await storage.logWebAuthnAttempt({
          userId,
          credentialId: credentialIdStr,
          attemptType: 'authentication',
          isSuccessful: true,
          ipAddress: '',
          userAgent: '',
        });

        return { verified: true };
      } else {
        // Log failed attempt
        await storage.logWebAuthnAttempt({
          userId,
          credentialId: credentialIdStr,
          attemptType: 'authentication',
          isSuccessful: false,
          failureReason: 'Authentication verification failed',
          ipAddress: '',
          userAgent: '',
        });

        return { verified: false, error: 'Authentication verification failed' };
      }
    } catch (error) {
      console.error('Error verifying authentication:', error);
      return { verified: false, error: 'Authentication verification error' };
    }
  }

  async getUserCredentials(userId: string) {
    try {
      return await storage.getWebAuthnCredentials(userId);
    } catch (error) {
      console.error('Error getting user credentials:', error);
      return [];
    }
  }

  async deleteCredential(userId: string, credentialId: string) {
    try {
      await storage.deleteWebAuthnCredential(userId, credentialId);
      return true;
    } catch (error) {
      console.error('Error deleting credential:', error);
      return false;
    }
  }
}

export const webauthnService = new WebAuthnServiceImpl();

// Helper function to detect if WebAuthn is supported on the client
export const isWebAuthnSupported = () => {
  return typeof window !== 'undefined' && 
         'credentials' in navigator && 
         'create' in navigator.credentials && 
         'get' in navigator.credentials;
};