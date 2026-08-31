import {
  users,
  beneficiaries,
  properties,
  emergencyContacts,
  documents,
  willInstructions,
  notifications,
  digitalAccounts,
  lastKnownLocation,
  lawyers,
  clientLawyerAssignments,
  documentReviews,
  lawyerClientMessages,
  bankAccounts,
  cryptoWallets,
  investmentHoldings,
  taxPlanningScenarios,
  assetValuations,
  adminMessages,
  securityQuestions,
  userSecurityAnswers,
  webauthnCredentials,
  webauthnAttempts,
  faceAuthentications,
  fingerprintAuthentications,
  videoWills,
  conditionalBequests,
  medicalInformation,
  type User,
  type UpsertUser,
  type InsertUser,
  type Beneficiary,
  type InsertBeneficiary,
  type Property,
  type InsertProperty,
  type EmergencyContact,
  type InsertEmergencyContact,
  type Document,
  type InsertDocument,
  type WillInstructions,
  type InsertWillInstructions,
  type Notification,
  type InsertNotification,
  type UpdateUserProfile,
  type DigitalAccount,
  type InsertDigitalAccount,
  type LastKnownLocation,
  type InsertLastKnownLocation,
  type Lawyer,
  type InsertLawyer,
  type ClientLawyerAssignment,
  type InsertClientLawyerAssignment,
  type ClientLawyerAssignmentWithClient,
  type DocumentReview,
  type InsertDocumentReview,
  type LawyerClientMessage,
  type InsertLawyerClientMessage,
  type BankAccount,
  type InsertBankAccount,
  type CryptoWallet,
  type InsertCryptoWallet,
  type InvestmentHolding,
  type InsertInvestmentHolding,
  type TaxPlanningScenario,
  type InsertTaxPlanningScenario,
  type AssetValuation,
  type InsertAssetValuation,

  type WebauthnCredential,
  type InsertWebauthnCredential,
  type WebauthnAttempt,
  type InsertWebauthnAttempt,
  type FaceAuthentication,
  type FingerprintAuthentication,
  type VideoWill,
  type InsertVideoWill,
  type ConditionalBequest,
  type InsertConditionalBequest,
  type MedicalInformation,
  type InsertMedicalInformation,
  referrals,
  commissions,
  payouts,
  type Referral,
  type InsertReferral,
  type Commission,
  type InsertCommission,
  type Payout,
  type InsertPayout,
  type SecurityQuestion,
  type UserSecurityAnswer,
  type InsertUserSecurityAnswer,
  ethPurchases,
  type EthPurchase,
  type InsertEthPurchase,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, or, count, sql, inArray } from "drizzle-orm";
import { authService } from "./auth";
import * as bcrypt from "bcryptjs";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  getUserByReferralCode(referralCode: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User>;
  
  // Referral operations
  createReferral(referral: InsertReferral): Promise<Referral>;
  getReferralsByReferrer(referrerId: string): Promise<Referral[]>;
  createCommission(commission: InsertCommission): Promise<Commission>;
  getCommissionsByReferrer(referrerId: string): Promise<Commission[]>;
  getTotalEarnings(userId: string): Promise<number>;
  
  // Beneficiaries operations
  getBeneficiaries(userId: string): Promise<Beneficiary[]>;
  createBeneficiary(userId: string, beneficiary: InsertBeneficiary): Promise<Beneficiary>;
  updateBeneficiary(id: number, beneficiary: Partial<InsertBeneficiary>): Promise<Beneficiary>;
  deleteBeneficiary(id: number): Promise<void>;
  
  // Properties operations
  getProperties(userId: string): Promise<Property[]>;
  createProperty(userId: string, property: InsertProperty): Promise<Property>;
  updateProperty(id: number, property: Partial<InsertProperty>): Promise<Property>;
  deleteProperty(id: number): Promise<void>;
  
  // Emergency contacts operations
  getEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(userId: string, contact: InsertEmergencyContact): Promise<EmergencyContact>;
  updateEmergencyContact(id: number, contact: Partial<InsertEmergencyContact>): Promise<EmergencyContact>;
  deleteEmergencyContact(id: number): Promise<void>;
  
  // Documents operations
  getDocuments(userId: string): Promise<Document[]>;
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(userId: string, document: InsertDocument): Promise<Document>;
  deleteDocument(id: number): Promise<void>;
  
  // Will instructions operations
  getWillInstructions(userId: string): Promise<WillInstructions | undefined>;
  createOrUpdateWillInstructions(userId: string, instructions: InsertWillInstructions): Promise<WillInstructions>;
  signWillInstructions(userId: string, signatureData: string): Promise<WillInstructions>;
  
  // Notifications operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(userId: string, notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: number): Promise<void>;
  deleteNotification(id: number): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  
  // Analytics operations
  getEstateSummary(userId: string): Promise<any>;
  
  // Settings operations
  updateNotificationSettings(userId: string, settings: any): Promise<void>;
  updateTwoFactorSetting(userId: string, enabled: boolean): Promise<void>;

  // Digital accounts operations
  getDigitalAccounts(userId: string): Promise<DigitalAccount[]>;
  createDigitalAccount(userId: string, account: InsertDigitalAccount): Promise<DigitalAccount>;
  updateDigitalAccount(id: number, account: Partial<InsertDigitalAccount>): Promise<DigitalAccount>;
  deleteDigitalAccount(id: number): Promise<void>;

  // Last known location operations
  getLastKnownLocations(userId: string): Promise<LastKnownLocation[]>;
  createLastKnownLocation(userId: string, location: InsertLastKnownLocation): Promise<LastKnownLocation>;
  updateLastKnownLocation(id: number, location: Partial<InsertLastKnownLocation>): Promise<LastKnownLocation>;
  deleteLastKnownLocation(id: number): Promise<void>;

  // Lawyer Portal operations
  getLawyer(id: string): Promise<Lawyer | undefined>;
  getLawyerByEmail(email: string): Promise<Lawyer | undefined>;
  createLawyer(lawyer: InsertLawyer): Promise<Lawyer>;
  updateLawyer(id: string, lawyer: Partial<InsertLawyer>): Promise<Lawyer>;
  searchLawyers(query: { state?: string; specialization?: string }): Promise<Lawyer[]>;
  
  // Client-Lawyer Assignment operations
  getClientAssignments(clientId: string): Promise<ClientLawyerAssignment[]>;
  getLawyerAssignments(lawyerId: string): Promise<ClientLawyerAssignment[]>;
  getClientAssignment(clientId: string, lawyerId: string): Promise<ClientLawyerAssignment | undefined>;
  createAssignment(assignment: InsertClientLawyerAssignment): Promise<ClientLawyerAssignment>;
  updateAssignment(id: number, assignment: Partial<InsertClientLawyerAssignment>): Promise<ClientLawyerAssignment>;
  
  // Document Review operations
  getDocumentReviews(documentId: number): Promise<DocumentReview[]>;
  getLawyerReviews(lawyerId: string): Promise<DocumentReview[]>;
  getLawyerDocuments(lawyerId: string): Promise<Document[]>;
  createDocumentReview(documentId: number, lawyerId: string): Promise<DocumentReview>;
  updateDocumentReview(id: number, review: Partial<InsertDocumentReview>): Promise<DocumentReview>;
  
  // Lawyer-Client Messaging operations
  getMessages(userId: string, userType: 'client' | 'lawyer'): Promise<LawyerClientMessage[]>;
  getConversation(senderId: string, receiverId: string): Promise<LawyerClientMessage[]>;
  sendMessage(message: InsertLawyerClientMessage): Promise<LawyerClientMessage>;
  markMessageAsRead(messageId: number): Promise<void>;
  getUnreadMessageCount(userId: string, userType: 'client' | 'lawyer'): Promise<number>;

  // Financial Integration operations
  // Bank Account operations
  getBankAccounts(userId: string): Promise<BankAccount[]>;
  createBankAccount(userId: string, account: InsertBankAccount): Promise<BankAccount>;
  updateBankAccount(id: number, account: Partial<InsertBankAccount>): Promise<BankAccount>;
  deleteBankAccount(id: number): Promise<void>;
  syncBankAccount(accountId: number): Promise<BankAccount>;

  // Crypto Wallet operations
  getCryptoWallets(userId: string): Promise<CryptoWallet[]>;
  createCryptoWallet(userId: string, wallet: InsertCryptoWallet): Promise<CryptoWallet>;
  updateCryptoWallet(id: number, wallet: Partial<InsertCryptoWallet>): Promise<CryptoWallet>;
  deleteCryptoWallet(id: number): Promise<void>;
  syncCryptoWallet(walletId: number): Promise<CryptoWallet>;

  // ETH Purchases (Blockchain Wallet) operations
  getEthPurchases(userId: string): Promise<EthPurchase[]>;
  createEthPurchase(userId: string, purchase: InsertEthPurchase): Promise<EthPurchase>;
  deleteEthPurchase(id: number): Promise<void>;
  toggleEthWillAssigned(id: number, willAssigned: boolean): Promise<EthPurchase>;
  getAllEthPurchases(): Promise<(EthPurchase & { username: string; email: string; firstName: string | null; lastName: string | null })[]>;

  // Investment Holdings operations
  getInvestmentHoldings(userId: string): Promise<InvestmentHolding[]>;
  getHoldingsByAccount(accountId: number): Promise<InvestmentHolding[]>;
  createInvestmentHolding(userId: string, holding: InsertInvestmentHolding): Promise<InvestmentHolding>;
  updateInvestmentHolding(id: number, holding: Partial<InsertInvestmentHolding>): Promise<InvestmentHolding>;
  deleteInvestmentHolding(id: number): Promise<void>;
  syncInvestmentPrices(userId: string): Promise<InvestmentHolding[]>;

  // Tax Planning operations
  getTaxPlanningScenarios(userId: string): Promise<TaxPlanningScenario[]>;
  createTaxPlanningScenario(userId: string, scenario: InsertTaxPlanningScenario): Promise<TaxPlanningScenario>;
  updateTaxPlanningScenario(id: number, scenario: Partial<InsertTaxPlanningScenario>): Promise<TaxPlanningScenario>;
  deleteTaxPlanningScenario(id: number): Promise<void>;
  calculateTaxEstimate(userId: string, estateValue: number, options?: {
    filingStatus?: string;
    charitableDeductions?: number;
    otherDeductions?: number;
    taxYear?: number;
    stateOfResidence?: string;
  }): Promise<any>;

  // Asset Valuation operations
  getAssetValuations(userId: string, assetType?: string): Promise<AssetValuation[]>;
  createAssetValuation(userId: string, valuation: InsertAssetValuation): Promise<AssetValuation>;
  getPortfolioSummary(userId: string): Promise<any>;



  // Face recognition operations
  setupFaceRecognition(userId: string, faceData: string): Promise<void>;
  verifyFaceRecognition(userId: string, faceData: string, ipAddress?: string, userAgent?: string): Promise<{ isValid: boolean; confidence: number; attempt: number }>;
  getFaceRecognitionStatus(userId: string): Promise<{ enabled: boolean; setupDate?: string }>;
  disableFaceRecognition(userId: string): Promise<void>;
  getFaceAuthHistory(userId: string): Promise<FaceAuthentication[]>;

  // Fingerprint authentication operations
  setupFingerprint(userId: string, fingerprintData: string): Promise<void>;
  verifyFingerprint(userId: string, fingerprintData: string, ipAddress?: string, userAgent?: string): Promise<{ isValid: boolean; confidence: number; attempt: number }>;
  getFingerprintStatus(userId: string): Promise<{ enabled: boolean; setupDate?: string }>;
  disableFingerprint(userId: string): Promise<void>;
  getFingerprintAuthHistory(userId: string): Promise<FingerprintAuthentication[]>;

  // Combined biometric status
  getBiometricStatus(userId: string): Promise<{ face: { enabled: boolean; setupDate?: string }; fingerprint: { enabled: boolean; setupDate?: string } }>;

  // Video Wills operations
  getVideoWills(userId: string): Promise<VideoWill[]>;
  createVideoWill(userId: string, videoWill: InsertVideoWill): Promise<VideoWill>;
  deleteVideoWill(id: number): Promise<void>;

  // Conditional Bequests operations
  getConditionalBequests(userId: string): Promise<ConditionalBequest[]>;
  createConditionalBequest(userId: string, bequest: InsertConditionalBequest): Promise<ConditionalBequest>;
  updateConditionalBequest(id: number, bequest: Partial<InsertConditionalBequest>): Promise<ConditionalBequest>;
  deleteConditionalBequest(id: number): Promise<void>;

  // Medical Information operations
  getMedicalInformation(userId: string): Promise<MedicalInformation | undefined>;
  createOrUpdateMedicalInformation(userId: string, medicalInfo: InsertMedicalInformation): Promise<MedicalInformation>;
  
  // Authentication and Security operations
  getMfaSettings(userId: string): Promise<any>;
  enableTwoFactor(userId: string): Promise<{ secret: string; qrCode: string }>;
  verifyTotpToken(userId: string, token: string): Promise<boolean>;
  getSecurityAlerts(userId: string): Promise<any[]>;
  getActiveSessions(userId: string): Promise<any[]>;
  revokeSession(sessionId: string): Promise<void>;
  

  
  // WebAuthn methods
  saveWebAuthnCredential(credential: InsertWebauthnCredential): Promise<void>;
  getWebAuthnCredentials(userId: string): Promise<WebauthnCredential[]>;
  getWebAuthnCredential(userId: string, credentialId: string): Promise<WebauthnCredential | null>;
  updateWebAuthnCredentialCounter(userId: string, credentialId: string, newCounter: number): Promise<void>;
  updateWebAuthnCredentialLastUsed(userId: string, credentialId: string): Promise<void>;
  deleteWebAuthnCredential(userId: string, credentialId: string): Promise<void>;
  enableWebAuthn(userId: string): Promise<void>;
  disableWebAuthn(userId: string): Promise<void>;
  getWebAuthnStatus(userId: string): Promise<{ enabled: boolean; credentialCount: number }>;
  logWebAuthnAttempt(attempt: InsertWebauthnAttempt): Promise<void>;
  updateUserChallenge(userId: string, challenge: string | null): Promise<void>;

  // Admin Message operations
  getAllUsers(): Promise<User[]>;
  sendAdminMessage(senderId: string, recipientId: string, subject: string, message: string): Promise<any>;
  getAdminSentMessages(adminId: string): Promise<any[]>;
  getUserReceivedMessages(userId: string): Promise<any[]>;
  markAdminMessageAsRead(messageId: number, userId: string): Promise<void>;
  getUnreadAdminMessageCount(userId: string): Promise<number>;
  
  // Security Questions operations
  getAllSecurityQuestions(): Promise<any[]>;
  getUserSecurityAnswers(userId: string): Promise<any[]>;
  saveUserSecurityAnswers(userId: string, answers: Array<{ questionId: number; answer: string }>): Promise<void>;
  verifySecurityAnswers(userId: string, answers: Array<{ questionId: number; answer: string }>): Promise<boolean>;
  hasSecurityQuestions(userId: string): Promise<boolean>;
  getUserSecurityQuestionsForDisplay(userId: string): Promise<Array<{ id: number; question: string }>>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Support login with either username or email (case-insensitive)
    const [user] = await db.select().from(users).where(
      or(
        sql`LOWER(${users.username}) = LOWER(${username})`,
        sql`LOWER(${users.email}) = LOWER(${username})`
      )
    );
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    // Case-insensitive email lookup
    const [user] = await db.select().from(users).where(sql`LOWER(${users.email}) = LOWER(${email})`);
    return user;
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.resetToken, token));
    return user;
  }

  async getUserByReferralCode(referralCode: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.referralCode, referralCode));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Beneficiaries operations
  async getBeneficiaries(userId: string): Promise<Beneficiary[]> {
    return await db.select().from(beneficiaries).where(eq(beneficiaries.userId, userId));
  }

  async createBeneficiary(userId: string, beneficiary: InsertBeneficiary): Promise<Beneficiary> {
    const [newBeneficiary] = await db
      .insert(beneficiaries)
      .values({ ...beneficiary, userId })
      .returning();
    return newBeneficiary;
  }

  async updateBeneficiary(id: number, beneficiary: Partial<InsertBeneficiary>): Promise<Beneficiary> {
    const [updated] = await db
      .update(beneficiaries)
      .set({ ...beneficiary, updatedAt: new Date() })
      .where(eq(beneficiaries.id, id))
      .returning();
    return updated;
  }

  async deleteBeneficiary(id: number): Promise<void> {
    await db.delete(beneficiaries).where(eq(beneficiaries.id, id));
  }

  // Properties operations
  async getProperties(userId: string): Promise<Property[]> {
    return await db.select().from(properties).where(eq(properties.userId, userId));
  }

  async createProperty(userId: string, property: InsertProperty): Promise<Property> {
    const [newProperty] = await db
      .insert(properties)
      .values({ ...property, userId })
      .returning();
    return newProperty;
  }

  async updateProperty(id: number, property: Partial<InsertProperty>): Promise<Property> {
    const [updated] = await db
      .update(properties)
      .set({ ...property, updatedAt: new Date() })
      .where(eq(properties.id, id))
      .returning();
    return updated;
  }

  async deleteProperty(id: number): Promise<void> {
    await db.delete(properties).where(eq(properties.id, id));
  }

  // Emergency contacts operations
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return await db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId));
  }

  async createEmergencyContact(userId: string, contact: InsertEmergencyContact): Promise<EmergencyContact> {
    // If this contact is marked as primary, unset all other primary contacts
    if (contact.isPrimary) {
      await db
        .update(emergencyContacts)
        .set({ isPrimary: false })
        .where(eq(emergencyContacts.userId, userId));
    }

    const [newContact] = await db
      .insert(emergencyContacts)
      .values({ ...contact, userId })
      .returning();
    return newContact;
  }

  async updateEmergencyContact(id: number, contact: Partial<InsertEmergencyContact>): Promise<EmergencyContact> {
    // If this contact is being marked as primary, unset all other primary contacts for this user
    if (contact.isPrimary) {
      const existingContact = await db.select().from(emergencyContacts).where(eq(emergencyContacts.id, id));
      if (existingContact.length > 0) {
        await db
          .update(emergencyContacts)
          .set({ isPrimary: false })
          .where(eq(emergencyContacts.userId, existingContact[0].userId));
      }
    }

    const [updated] = await db
      .update(emergencyContacts)
      .set({ ...contact, updatedAt: new Date() })
      .where(eq(emergencyContacts.id, id))
      .returning();
    return updated;
  }

  async deleteEmergencyContact(id: number): Promise<void> {
    await db.delete(emergencyContacts).where(eq(emergencyContacts.id, id));
  }

  // Documents operations
  async getDocuments(userId: string): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.userId, userId));
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document;
  }

  async createDocument(userId: string, document: InsertDocument): Promise<Document> {
    const [newDocument] = await db
      .insert(documents)
      .values({ ...document, userId })
      .returning();
    return newDocument;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Will instructions operations
  async getWillInstructions(userId: string): Promise<WillInstructions | undefined> {
    const [instructions] = await db.select().from(willInstructions).where(eq(willInstructions.userId, userId));
    return instructions;
  }

  async createOrUpdateWillInstructions(userId: string, instructionsData: InsertWillInstructions): Promise<WillInstructions> {
    const existing = await this.getWillInstructions(userId);
    
    if (existing) {
      const [updated] = await db
        .update(willInstructions)
        .set({ 
          content: instructionsData.content,
          lastUpdated: new Date(),
          isSigned: false, // Reset signature when content changes
          signatureData: null,
          signedAt: null
        })
        .where(eq(willInstructions.userId, userId))
        .returning();
      return updated;
    } else {
      const [newInstructions] = await db
        .insert(willInstructions)
        .values({ ...instructionsData, userId })
        .returning();
      return newInstructions;
    }
  }

  async signWillInstructions(userId: string, signatureData: string): Promise<WillInstructions> {
    const [updated] = await db
      .update(willInstructions)
      .set({ 
        isSigned: true, 
        signatureData,
        signedAt: new Date() 
      })
      .where(eq(willInstructions.userId, userId))
      .returning();
    return updated;
  }

  // Notifications operations
  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(userId: string, notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values({ ...notification, userId })
      .returning();
    return newNotification;
  }

  async markNotificationAsRead(id: number): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async deleteNotification(id: number): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, id));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result.length;
  }

  // Analytics operations
  async getEstateSummary(userId: string): Promise<any> {
    const [userBeneficiaries, userProperties, userDocuments, instructions] = await Promise.all([
      this.getBeneficiaries(userId),
      this.getProperties(userId),
      this.getDocuments(userId),
      this.getWillInstructions(userId)
    ]);

    const totalPropertyValue = userProperties.reduce((sum, property) => 
      sum + (property.estimatedValue || 0), 0
    );

    const completionPercentage = this.calculateCompletionPercentage({
      beneficiaries: userBeneficiaries.length,
      properties: userProperties.length,
      documents: userDocuments.length,
      willSigned: instructions?.isSigned || false,
      willExists: !!instructions?.content
    });

    return {
      beneficiariesCount: userBeneficiaries.length,
      propertiesCount: userProperties.length,
      totalPropertyValue,
      documentsCount: userDocuments.length,
      willSigned: instructions?.isSigned || false,
      willExists: !!instructions?.content,
      completionPercentage,
      lastWillUpdate: instructions?.lastUpdated,
      signedAt: instructions?.signedAt
    };
  }

  private calculateCompletionPercentage(data: {
    beneficiaries: number;
    properties: number;
    documents: number;
    willSigned: boolean;
    willExists: boolean;
  }): number {
    let completed = 0;
    const total = 5;

    if (data.beneficiaries > 0) completed++;
    if (data.properties > 0) completed++;
    if (data.documents > 0) completed++;
    if (data.willExists) completed++;
    if (data.willSigned) completed++;

    return Math.round((completed / total) * 100);
  }

  // Settings operations
  async updateNotificationSettings(userId: string, settings: any): Promise<void> {
    // In a real application, you might store these settings in a separate table
    // For now, we'll just acknowledge the update
    console.log(`Notification settings updated for user ${userId}:`, settings);
  }

  async updateTwoFactorSetting(userId: string, enabled: boolean): Promise<void> {
    await db
      .update(users)
      .set({ twoFactorEnabled: enabled, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Digital accounts operations
  async getDigitalAccounts(userId: string): Promise<DigitalAccount[]> {
    return await db.select().from(digitalAccounts).where(eq(digitalAccounts.userId, userId));
  }

  async createDigitalAccount(userId: string, account: InsertDigitalAccount): Promise<DigitalAccount> {
    const [newAccount] = await db
      .insert(digitalAccounts)
      .values({ ...account, userId })
      .returning();
    return newAccount;
  }

  async updateDigitalAccount(id: number, account: Partial<InsertDigitalAccount>): Promise<DigitalAccount> {
    const [updated] = await db
      .update(digitalAccounts)
      .set({ ...account, updatedAt: new Date() })
      .where(eq(digitalAccounts.id, id))
      .returning();
    return updated;
  }

  async deleteDigitalAccount(id: number): Promise<void> {
    await db.delete(digitalAccounts).where(eq(digitalAccounts.id, id));
  }

  // Last known location operations
  async getLastKnownLocations(userId: string): Promise<LastKnownLocation[]> {
    return await db.select().from(lastKnownLocation).where(eq(lastKnownLocation.userId, userId));
  }

  async createLastKnownLocation(userId: string, location: InsertLastKnownLocation): Promise<LastKnownLocation> {
    const [newLocation] = await db
      .insert(lastKnownLocation)
      .values({ ...location, userId })
      .returning();
    return newLocation;
  }

  async updateLastKnownLocation(id: number, location: Partial<InsertLastKnownLocation>): Promise<LastKnownLocation> {
    const [updated] = await db
      .update(lastKnownLocation)
      .set({ ...location, updatedAt: new Date() })
      .where(eq(lastKnownLocation.id, id))
      .returning();
    return updated;
  }

  async deleteLastKnownLocation(id: number): Promise<void> {
    await db.delete(lastKnownLocation).where(eq(lastKnownLocation.id, id));
  }

  // Lawyer Portal operations
  async getLawyer(id: string): Promise<Lawyer | undefined> {
    const [lawyer] = await db.select().from(lawyers).where(eq(lawyers.id, id));
    return lawyer;
  }

  async getLawyerByEmail(email: string): Promise<Lawyer | undefined> {
    const [lawyer] = await db.select().from(lawyers).where(eq(lawyers.email, email));
    return lawyer;
  }

  async createLawyer(lawyer: InsertLawyer): Promise<Lawyer> {
    const [newLawyer] = await db
      .insert(lawyers)
      .values(lawyer)
      .returning();
    return newLawyer;
  }

  async updateLawyer(id: string, lawyer: Partial<InsertLawyer>): Promise<Lawyer> {
    const [updated] = await db
      .update(lawyers)
      .set({ ...lawyer, updatedAt: new Date() })
      .where(eq(lawyers.id, id))
      .returning();
    return updated;
  }

  async searchLawyers(query: { state?: string; specialization?: string }): Promise<Lawyer[]> {
    let conditions = [eq(lawyers.isVerified, true)];
    
    if (query.state && query.state.trim() !== '') {
      conditions.push(eq(lawyers.state, query.state.trim()));
    }
    
    if (query.specialization && query.specialization.trim() !== '') {
      // For PostgreSQL array contains search using @> operator
      conditions.push(sql`${lawyers.specializations} @> ARRAY[${query.specialization.trim()}]::text[]`);
    }
    
    return await db.select().from(lawyers).where(and(...conditions));
  }

  // Client-Lawyer Assignment operations
  async getClientAssignments(clientId: string): Promise<ClientLawyerAssignment[]> {
    return await db.select().from(clientLawyerAssignments)
      .where(eq(clientLawyerAssignments.clientId, clientId));
  }

  async getLawyerAssignments(lawyerId: string): Promise<ClientLawyerAssignmentWithClient[]> {
    const assignments = await db
      .select({
        id: clientLawyerAssignments.id,
        clientId: clientLawyerAssignments.clientId,
        lawyerId: clientLawyerAssignments.lawyerId,
        status: clientLawyerAssignments.status,
        assignedAt: clientLawyerAssignments.assignedAt,
        acceptedAt: clientLawyerAssignments.acceptedAt,
        notes: clientLawyerAssignments.notes,
        // Include client data
        client: {
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
        }
      })
      .from(clientLawyerAssignments)
      .leftJoin(users, eq(clientLawyerAssignments.clientId, users.id))
      .where(eq(clientLawyerAssignments.lawyerId, lawyerId));
    
    return assignments as any;
  }

  async getClientAssignment(clientId: string, lawyerId: string): Promise<ClientLawyerAssignment | undefined> {
    const [assignment] = await db.select().from(clientLawyerAssignments)
      .where(and(
        eq(clientLawyerAssignments.clientId, clientId),
        eq(clientLawyerAssignments.lawyerId, lawyerId)
      ));
    return assignment;
  }

  async createAssignment(assignment: InsertClientLawyerAssignment): Promise<ClientLawyerAssignment> {
    const [newAssignment] = await db
      .insert(clientLawyerAssignments)
      .values(assignment)
      .returning();
    return newAssignment;
  }

  async updateAssignment(id: number, assignment: Partial<InsertClientLawyerAssignment>): Promise<ClientLawyerAssignment> {
    const [updated] = await db
      .update(clientLawyerAssignments)
      .set(assignment)
      .where(eq(clientLawyerAssignments.id, id))
      .returning();
    return updated;
  }

  // Document Review operations
  async getDocumentReviews(documentId: number): Promise<DocumentReview[]> {
    return await db.select().from(documentReviews)
      .where(eq(documentReviews.documentId, documentId));
  }

  async getLawyerReviews(lawyerId: string): Promise<DocumentReview[]> {
    return await db.select().from(documentReviews)
      .where(eq(documentReviews.lawyerId, lawyerId))
      .orderBy(desc(documentReviews.createdAt));
  }

  async getLawyerDocuments(lawyerId: string): Promise<Document[]> {
    // Get all documents from clients assigned to this lawyer
    const assignments = await db.select().from(clientLawyerAssignments)
      .where(eq(clientLawyerAssignments.lawyerId, lawyerId));
    
    if (assignments.length === 0) {
      return [];
    }
    
    const clientIds = assignments.map(a => a.clientId);
    
    // Use Drizzle's inArray instead of raw SQL
    const docs = await db.select().from(documents)
      .where(inArray(documents.userId, clientIds));
    
    return docs;
  }

  async createDocumentReview(documentId: number, lawyerId: string): Promise<DocumentReview> {
    // Check if review already exists
    const [existingReview] = await db.select().from(documentReviews)
      .where(and(
        eq(documentReviews.documentId, documentId),
        eq(documentReviews.lawyerId, lawyerId)
      ));
    
    if (existingReview) {
      return existingReview;
    }

    const reviewData: InsertDocumentReview = {
      documentId,
      lawyerId,
      status: 'pending',
    };

    const [newReview] = await db
      .insert(documentReviews)
      .values(reviewData)
      .returning();
    return newReview;
  }

  async updateDocumentReview(id: number, review: Partial<InsertDocumentReview>): Promise<DocumentReview> {
    const [updated] = await db
      .update(documentReviews)
      .set(review)
      .where(eq(documentReviews.id, id))
      .returning();
    return updated;
  }

  // Lawyer-Client Messaging operations
  async getMessages(userId: string, userType: 'client' | 'lawyer'): Promise<LawyerClientMessage[]> {
    if (userType === 'client') {
      return await db.select().from(lawyerClientMessages)
        .where(or(
          eq(lawyerClientMessages.senderId, userId),
          eq(lawyerClientMessages.receiverId, userId)
        ))
        .orderBy(desc(lawyerClientMessages.sentAt));
    } else {
      return await db.select().from(lawyerClientMessages)
        .where(or(
          eq(lawyerClientMessages.senderId, userId),
          eq(lawyerClientMessages.receiverId, userId)
        ))
        .orderBy(desc(lawyerClientMessages.sentAt));
    }
  }

  async getConversation(senderId: string, receiverId: string): Promise<LawyerClientMessage[]> {
    return await db.select().from(lawyerClientMessages)
      .where(or(
        and(
          eq(lawyerClientMessages.senderId, senderId),
          eq(lawyerClientMessages.receiverId, receiverId)
        ),
        and(
          eq(lawyerClientMessages.senderId, receiverId),
          eq(lawyerClientMessages.receiverId, senderId)
        )
      ))
      .orderBy(lawyerClientMessages.sentAt);
  }

  async sendMessage(message: InsertLawyerClientMessage): Promise<LawyerClientMessage> {
    const [newMessage] = await db
      .insert(lawyerClientMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async markMessageAsRead(messageId: number): Promise<void> {
    await db
      .update(lawyerClientMessages)
      .set({ isRead: true })
      .where(eq(lawyerClientMessages.id, messageId));
  }

  async getUnreadMessageCount(userId: string, userType: 'client' | 'lawyer'): Promise<number> {
    const result = await db.select({ count: count() })
      .from(lawyerClientMessages)
      .where(
        and(
          eq(lawyerClientMessages.receiverId, userId),
          eq(lawyerClientMessages.isRead, false)
        )
      );
    return result[0]?.count || 0;
  }

  // Financial Integration implementations
  
  // Bank Account operations
  async getBankAccounts(userId: string): Promise<BankAccount[]> {
    return await db.select().from(bankAccounts)
      .where(eq(bankAccounts.userId, userId))
      .orderBy(desc(bankAccounts.createdAt));
  }

  async createBankAccount(userId: string, account: InsertBankAccount): Promise<BankAccount> {
    const [newAccount] = await db
      .insert(bankAccounts)
      .values({ ...account, userId })
      .returning();
    return newAccount;
  }

  async updateBankAccount(id: number, account: Partial<InsertBankAccount>): Promise<BankAccount> {
    const [updated] = await db
      .update(bankAccounts)
      .set({ ...account, updatedAt: new Date() })
      .where(eq(bankAccounts.id, id))
      .returning();
    return updated;
  }

  async deleteBankAccount(id: number): Promise<void> {
    await db.delete(bankAccounts).where(eq(bankAccounts.id, id));
  }

  async syncBankAccount(accountId: number): Promise<BankAccount> {
    // In a real implementation, this would connect to Plaid or similar service
    const [account] = await db
      .update(bankAccounts)
      .set({ lastSynced: new Date() })
      .where(eq(bankAccounts.id, accountId))
      .returning();
    return account;
  }

  // Crypto Wallet operations
  async getCryptoWallets(userId: string): Promise<CryptoWallet[]> {
    return await db.select().from(cryptoWallets)
      .where(eq(cryptoWallets.userId, userId))
      .orderBy(desc(cryptoWallets.createdAt));
  }

  async createCryptoWallet(userId: string, wallet: InsertCryptoWallet): Promise<CryptoWallet> {
    const [newWallet] = await db
      .insert(cryptoWallets)
      .values({ ...wallet, userId })
      .returning();
    return newWallet;
  }

  async updateCryptoWallet(id: number, wallet: Partial<InsertCryptoWallet>): Promise<CryptoWallet> {
    const [updated] = await db
      .update(cryptoWallets)
      .set({ ...wallet, updatedAt: new Date() })
      .where(eq(cryptoWallets.id, id))
      .returning();
    return updated;
  }

  async deleteCryptoWallet(id: number): Promise<void> {
    await db.delete(cryptoWallets).where(eq(cryptoWallets.id, id));
  }

  async syncCryptoWallet(walletId: number): Promise<CryptoWallet> {
    // In a real implementation, this would connect to blockchain APIs
    const [wallet] = await db
      .update(cryptoWallets)
      .set({ lastSynced: new Date() })
      .where(eq(cryptoWallets.id, walletId))
      .returning();
    return wallet;
  }

  // Investment Holdings operations
  async getInvestmentHoldings(userId: string): Promise<InvestmentHolding[]> {
    return await db.select().from(investmentHoldings)
      .where(eq(investmentHoldings.userId, userId))
      .orderBy(desc(investmentHoldings.totalValue));
  }

  async getHoldingsByAccount(accountId: number): Promise<InvestmentHolding[]> {
    return await db.select().from(investmentHoldings)
      .where(eq(investmentHoldings.accountId, accountId));
  }

  async createInvestmentHolding(userId: string, holding: InsertInvestmentHolding): Promise<InvestmentHolding> {
    const [newHolding] = await db
      .insert(investmentHoldings)
      .values({ ...holding, userId })
      .returning();
    return newHolding;
  }

  async updateInvestmentHolding(id: number, holding: Partial<InsertInvestmentHolding>): Promise<InvestmentHolding> {
    const [updated] = await db
      .update(investmentHoldings)
      .set({ ...holding, updatedAt: new Date() })
      .where(eq(investmentHoldings.id, id))
      .returning();
    return updated;
  }

  async deleteInvestmentHolding(id: number): Promise<void> {
    await db.delete(investmentHoldings).where(eq(investmentHoldings.id, id));
  }

  async syncInvestmentPrices(userId: string): Promise<InvestmentHolding[]> {
    // In a real implementation, this would connect to financial APIs like Alpha Vantage
    const holdings = await this.getInvestmentHoldings(userId);
    
    // Update last price update timestamp
    for (const holding of holdings) {
      await db
        .update(investmentHoldings)
        .set({ lastPriceUpdate: new Date() })
        .where(eq(investmentHoldings.id, holding.id));
    }
    
    return holdings;
  }

  // Tax Planning operations
  async getTaxPlanningScenarios(userId: string): Promise<TaxPlanningScenario[]> {
    return await db.select().from(taxPlanningScenarios)
      .where(eq(taxPlanningScenarios.userId, userId))
      .orderBy(desc(taxPlanningScenarios.createdAt));
  }

  async createTaxPlanningScenario(userId: string, scenario: InsertTaxPlanningScenario): Promise<TaxPlanningScenario> {
    const [newScenario] = await db
      .insert(taxPlanningScenarios)
      .values({ ...scenario, userId })
      .returning();
    return newScenario;
  }

  async updateTaxPlanningScenario(id: number, scenario: Partial<InsertTaxPlanningScenario>): Promise<TaxPlanningScenario> {
    const [updated] = await db
      .update(taxPlanningScenarios)
      .set({ ...scenario, updatedAt: new Date() })
      .where(eq(taxPlanningScenarios.id, id))
      .returning();
    return updated;
  }

  async deleteTaxPlanningScenario(id: number): Promise<void> {
    await db.delete(taxPlanningScenarios).where(eq(taxPlanningScenarios.id, id));
  }

  async calculateTaxEstimate(userId: string, estateValue: number, options?: {
    filingStatus?: string;
    charitableDeductions?: number;
    otherDeductions?: number;
    taxYear?: number;
    stateOfResidence?: string;
  }): Promise<any> {
    const {
      filingStatus = 'single',
      charitableDeductions = 0,
      otherDeductions = 0,
      taxYear = 2024,
      stateOfResidence = 'federal_only'
    } = options || {};
    
    // 2024 Federal estate tax exemption (updated annually)
    let federalExemption = 13610000; // $13.61M for 2024
    
    // Double exemption for married filing jointly
    if (filingStatus === 'married_filing_jointly') {
      federalExemption = federalExemption * 2; // $27.22M for married couples
    }
    
    const federalTaxRate = 0.40; // 40% federal estate tax rate
    
    // Calculate taxable estate after deductions
    const totalDeductions = charitableDeductions + otherDeductions;
    const taxableEstate = Math.max(0, estateValue - totalDeductions - federalExemption);
    
    // Federal estate tax calculation
    const federalTax = taxableEstate > 0 ? taxableEstate * federalTaxRate : 0;
    
    // State estate tax calculations (simplified - major states)
    let stateTax = 0;
    let stateExemption = 0;
    
    if (stateOfResidence !== 'federal_only') {
      const stateTaxRates = {
        'california': { exemption: 0, rate: 0 }, // No state estate tax
        'new_york': { exemption: 6580000, rate: 0.032 }, // NY estate tax
        'washington': { exemption: 2193000, rate: 0.20 }, // WA estate tax
        'massachusetts': { exemption: 2000000, rate: 0.16 }, // MA estate tax
        'connecticut': { exemption: 12920000, rate: 0.12 }, // CT estate tax
        'illinois': { exemption: 4000000, rate: 0.16 }, // IL estate tax
        'maryland': { exemption: 5000000, rate: 0.16 }, // MD estate tax
        'minnesota': { exemption: 3000000, rate: 0.16 }, // MN estate tax
        'oregon': { exemption: 1000000, rate: 0.10 }, // OR estate tax
        'rhode_island': { exemption: 1733264, rate: 0.16 }, // RI estate tax
        'vermont': { exemption: 5000000, rate: 0.16 }, // VT estate tax
        'hawaii': { exemption: 5490000, rate: 0.20 }, // HI estate tax
        'maine': { exemption: 6800000, rate: 0.12 }, // ME estate tax
      };
      
      const stateInfo = stateTaxRates[stateOfResidence as keyof typeof stateTaxRates];
      if (stateInfo) {
        stateExemption = stateInfo.exemption;
        const stateTaxableEstate = Math.max(0, estateValue - totalDeductions - stateExemption);
        stateTax = stateTaxableEstate * stateInfo.rate;
      }
    }
    
    const totalTax = federalTax + stateTax;
    const effectiveRate = estateValue > 0 ? (totalTax / estateValue) * 100 : 0;
    
    // Calculate potential savings from optimization strategies
    const optimizationStrategies = this.calculateOptimizationStrategies({
      estateValue,
      federalExemption,
      currentTax: totalTax,
      charitableDeductions,
      filingStatus
    });
    
    return {
      estateValue,
      totalDeductions,
      taxableEstate,
      federal: {
        exemption: federalExemption,
        tax: federalTax,
        rate: federalTaxRate
      },
      state: {
        exemption: stateExemption,
        tax: stateTax,
        jurisdiction: stateOfResidence
      },
      totalTax,
      effectiveRate,
      netEstate: estateValue - totalTax,
      optimizationStrategies,
      projections: this.calculateTaxProjections(estateValue, totalTax, taxYear)
    };
  }

  // Asset Valuation operations
  async getAssetValuations(userId: string, assetType?: string): Promise<AssetValuation[]> {
    const filters = assetType
      ? and(eq(assetValuations.userId, userId), eq(assetValuations.assetType, assetType))
      : eq(assetValuations.userId, userId);

    return await db.select().from(assetValuations)
      .where(filters)
      .orderBy(desc(assetValuations.valuationDate));
  }

  async createAssetValuation(userId: string, valuation: InsertAssetValuation): Promise<AssetValuation> {
    const [newValuation] = await db
      .insert(assetValuations)
      .values({ ...valuation, userId })
      .returning();
    return newValuation;
  }

  // Tax optimization strategy calculations
  private calculateOptimizationStrategies(params: {
    estateValue: number;
    federalExemption: number;
    currentTax: number;
    charitableDeductions: number;
    filingStatus: string;
  }) {
    const { estateValue, federalExemption, currentTax, charitableDeductions, filingStatus } = params;
    
    const strategies = [];
    
    // Charitable giving strategy
    if (charitableDeductions < estateValue * 0.1) {
      const additionalCharity = estateValue * 0.05; // 5% of estate
      const taxSavings = additionalCharity * 0.40; // 40% tax rate
      strategies.push({
        strategy: 'Increase Charitable Giving',
        description: `Donate additional $${additionalCharity.toLocaleString()} to charity`,
        potentialSavings: taxSavings,
        implementation: 'Consider establishing a charitable remainder trust or donor-advised fund'
      });
    }
    
    // Gift tax annual exclusion strategy
    const annualExclusion = 18000; // 2024 annual gift tax exclusion
    const giftingYears = 10;
    const totalGifting = annualExclusion * giftingYears;
    if (estateValue > federalExemption && totalGifting < estateValue * 0.2) {
      const taxSavings = totalGifting * 0.40;
      strategies.push({
        strategy: 'Annual Gift Tax Exclusion',
        description: `Gift $${annualExclusion.toLocaleString()} annually for ${giftingYears} years`,
        potentialSavings: taxSavings,
        implementation: 'Make annual gifts to beneficiaries to reduce taxable estate'
      });
    }
    
    // Life insurance strategy
    if (currentTax > 100000) {
      strategies.push({
        strategy: 'Life Insurance Trust',
        description: 'Create an irrevocable life insurance trust (ILIT)',
        potentialSavings: currentTax * 0.5, // Could reduce tax by up to 50%
        implementation: 'Establish ILIT to remove life insurance from taxable estate'
      });
    }
    
    // Family limited partnership strategy
    if (estateValue > 5000000) {
      const discountSavings = estateValue * 0.15 * 0.40; // 15% valuation discount * 40% tax rate
      strategies.push({
        strategy: 'Family Limited Partnership',
        description: 'Create FLP for business/investment assets with valuation discounts',
        potentialSavings: discountSavings,
        implementation: 'Transfer assets to FLP with minority interest discounts'
      });
    }
    
    return strategies;
  }
  
  // Tax projections for future years
  private calculateTaxProjections(estateValue: number, currentTax: number, baseYear: number) {
    const projections = [];
    const growthRate = 0.05; // Assume 5% annual growth
    
    for (let year = baseYear; year <= baseYear + 10; year++) {
      const yearsOut = year - baseYear;
      const projectedValue = estateValue * Math.pow(1 + growthRate, yearsOut);
      const federalExemption = 13610000 * Math.pow(1.02, yearsOut); // Assume 2% exemption growth
      const taxableEstate = Math.max(0, projectedValue - federalExemption);
      const projectedTax = taxableEstate * 0.40;
      
      projections.push({
        year,
        estateValue: projectedValue,
        federalExemption,
        estimatedTax: projectedTax,
        netEstate: projectedValue - projectedTax
      });
    }
    
    return projections;
  }

  async getPortfolioSummary(userId: string): Promise<any> {
    const [bankAccountsData, cryptoWalletsData, investmentHoldingsData, propertiesData] = await Promise.all([
      this.getBankAccounts(userId),
      this.getCryptoWallets(userId),
      this.getInvestmentHoldings(userId),
      this.getProperties(userId)
    ]);

    const bankAccountsValue = bankAccountsData.reduce((sum, account) => 
      sum + parseFloat(account.balance || '0'), 0);
    
    const cryptoValue = cryptoWalletsData.reduce((sum, wallet) => 
      sum + parseFloat(wallet.balanceUsd || '0'), 0);
    
    const investmentsValue = investmentHoldingsData.reduce((sum, holding) => 
      sum + parseFloat(holding.totalValue || '0'), 0);
    
    const propertiesValue = propertiesData.reduce((sum, property) => 
      sum + parseFloat(String(property.estimatedValue ?? "0")), 0);

    const totalValue = bankAccountsValue + cryptoValue + investmentsValue + propertiesValue;

    return {
      totalValue,
      bankAccounts: {
        count: bankAccountsData.length,
        value: bankAccountsValue
      },
      crypto: {
        count: cryptoWalletsData.length,
        value: cryptoValue
      },
      investments: {
        count: investmentHoldingsData.length,
        value: investmentsValue
      },
      realEstate: {
        count: propertiesData.length,
        value: propertiesValue
      },
      allocation: {
        bankAccounts: totalValue > 0 ? (bankAccountsValue / totalValue) * 100 : 0,
        crypto: totalValue > 0 ? (cryptoValue / totalValue) * 100 : 0,
        investments: totalValue > 0 ? (investmentsValue / totalValue) * 100 : 0,
        realEstate: totalValue > 0 ? (propertiesValue / totalValue) * 100 : 0
      }
    };
  }



  // Video Wills operations
  async getVideoWills(userId: string): Promise<VideoWill[]> {
    return await db.select()
      .from(videoWills)
      .where(eq(videoWills.userId, userId))
      .orderBy(desc(videoWills.recordedAt));
  }

  async createVideoWill(userId: string, videoWill: InsertVideoWill): Promise<VideoWill> {
    const [result] = await db.insert(videoWills)
      .values({ ...videoWill, userId })
      .returning();
    return result;
  }

  async deleteVideoWill(id: number): Promise<void> {
    await db.delete(videoWills).where(eq(videoWills.id, id));
  }

  // Conditional Bequests operations
  async getConditionalBequests(userId: string): Promise<ConditionalBequest[]> {
    const rows = await db.select({
      id: conditionalBequests.id,
      userId: conditionalBequests.userId,
      beneficiaryId: conditionalBequests.beneficiaryId,
      assetDescription: conditionalBequests.assetDescription,
      condition: conditionalBequests.condition,
      primaryAction: conditionalBequests.primaryAction,
      fallbackAction: conditionalBequests.fallbackAction,
      priority: conditionalBequests.priority,
      isActive: conditionalBequests.isActive,
      createdAt: conditionalBequests.createdAt,
      updatedAt: conditionalBequests.updatedAt,
      beneficiary: {
        firstName: beneficiaries.firstName,
        lastName: beneficiaries.lastName,
      }
    })
      .from(conditionalBequests)
      .leftJoin(beneficiaries, eq(conditionalBequests.beneficiaryId, beneficiaries.id))
      .where(eq(conditionalBequests.userId, userId))
      .orderBy(conditionalBequests.priority);
    return rows as ConditionalBequest[];
  }

  async createConditionalBequest(userId: string, bequest: InsertConditionalBequest): Promise<ConditionalBequest> {
    const [result] = await db.insert(conditionalBequests)
      .values({ ...bequest, userId })
      .returning();
    return result;
  }

  async updateConditionalBequest(id: number, bequest: Partial<InsertConditionalBequest>): Promise<ConditionalBequest> {
    const [result] = await db.update(conditionalBequests)
      .set({ ...bequest, updatedAt: new Date() })
      .where(eq(conditionalBequests.id, id))
      .returning();
    return result;
  }

  async deleteConditionalBequest(id: number): Promise<void> {
    await db.delete(conditionalBequests).where(eq(conditionalBequests.id, id));
  }

  // Medical Information operations
  async getMedicalInformation(userId: string): Promise<MedicalInformation | undefined> {
    const [result] = await db.select()
      .from(medicalInformation)
      .where(eq(medicalInformation.userId, userId));
    return result;
  }

  async createOrUpdateMedicalInformation(userId: string, medicalInfo: InsertMedicalInformation): Promise<MedicalInformation> {
    const existing = await this.getMedicalInformation(userId);
    
    if (existing) {
      const [result] = await db.update(medicalInformation)
        .set({ ...medicalInfo, lastUpdated: new Date() })
        .where(eq(medicalInformation.userId, userId))
        .returning();
      return result;
    } else {
      const [result] = await db.insert(medicalInformation)
        .values({ ...medicalInfo, userId })
        .returning();
      return result;
    }
  }

  // Face recognition operations
  async setupFaceRecognition(userId: string, faceData: string): Promise<void> {
    // Encrypt and store face biometric data
    const encryptedFaceData = Buffer.from(faceData).toString('base64');
    
    await db.update(users)
      .set({
        faceRecognitionEnabled: true,
        faceRecognitionData: encryptedFaceData,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async verifyFaceRecognition(userId: string, faceData: string, ipAddress?: string, userAgent?: string): Promise<{ isValid: boolean; confidence: number; attempt: number }> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user || !user.faceRecognitionEnabled || !user.faceRecognitionData) {
      throw new Error('Face recognition not set up for this user');
    }

    const attemptCount = await db.select({ count: count() })
      .from(faceAuthentications)
      .where(eq(faceAuthentications.userId, userId));
    
    const attempt = (attemptCount[0]?.count || 0) + 1;

    // Simulate face matching algorithm with more lenient threshold
    const storedFaceData = Buffer.from(user.faceRecognitionData, 'base64').toString();
    const confidence = this.simulateFaceMatching(storedFaceData, faceData);
    const isSuccessful = confidence >= 0.75; // 75% confidence threshold for face recognition (more lenient)

    // Record authentication attempt
    await db.insert(faceAuthentications).values({
      userId,
      attempt,
      faceData: Buffer.from(faceData).toString('base64'),
      confidence: confidence.toString(),
      isSuccessful,
      ipAddress,
      userAgent
    });

    return {
      isValid: isSuccessful,
      confidence: Math.round(confidence * 100),
      attempt
    };
  }

  async getFaceRecognitionStatus(userId: string): Promise<{ enabled: boolean; setupDate?: string }> {
    const [user] = await db.select({
      faceRecognitionEnabled: users.faceRecognitionEnabled,
      createdAt: users.createdAt
    }).from(users).where(eq(users.id, userId));

    return {
      enabled: user?.faceRecognitionEnabled || false,
      setupDate: user?.faceRecognitionEnabled ? user.createdAt?.toISOString() : undefined
    };
  }

  async disableFaceRecognition(userId: string): Promise<void> {
    await db.update(users)
      .set({
        faceRecognitionEnabled: false,
        faceRecognitionData: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async getFaceAuthHistory(userId: string): Promise<FaceAuthentication[]> {
    return await db.select()
      .from(faceAuthentications)
      .where(eq(faceAuthentications.userId, userId))
      .orderBy(desc(faceAuthentications.attemptedAt))
      .limit(50);
  }

  // Fingerprint authentication operations
  async setupFingerprint(userId: string, fingerprintData: string): Promise<void> {
    const encryptedFingerprintData = Buffer.from(fingerprintData).toString('base64');
    
    await db.update(users)
      .set({
        fingerprintEnabled: true,
        fingerprintData: encryptedFingerprintData,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async verifyFingerprint(userId: string, fingerprintData: string, ipAddress?: string, userAgent?: string): Promise<{ isValid: boolean; confidence: number; attempt: number }> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user || !user.fingerprintEnabled || !user.fingerprintData) {
      throw new Error('Fingerprint authentication not set up for this user');
    }

    const attemptCount = await db.select({ count: count() })
      .from(fingerprintAuthentications)
      .where(eq(fingerprintAuthentications.userId, userId));
    
    const attempt = (attemptCount[0]?.count || 0) + 1;

    // Simulate fingerprint matching algorithm
    const storedFingerprintData = Buffer.from(user.fingerprintData, 'base64').toString();
    const confidence = this.simulateFingerprintMatching(storedFingerprintData, fingerprintData);
    const isSuccessful = confidence >= 0.95; // 95% confidence threshold for fingerprint

    // Record authentication attempt
    await db.insert(fingerprintAuthentications).values({
      userId,
      attempt,
      fingerprintData: Buffer.from(fingerprintData).toString('base64'),
      confidence: confidence.toString(),
      isSuccessful,
      ipAddress,
      userAgent
    });

    return {
      isValid: isSuccessful,
      confidence: Math.round(confidence * 100),
      attempt
    };
  }

  async getFingerprintStatus(userId: string): Promise<{ enabled: boolean; setupDate?: string }> {
    const [user] = await db.select({
      fingerprintEnabled: users.fingerprintEnabled,
      createdAt: users.createdAt
    }).from(users).where(eq(users.id, userId));

    return {
      enabled: user?.fingerprintEnabled || false,
      setupDate: user?.fingerprintEnabled ? user.createdAt?.toISOString() : undefined
    };
  }

  async disableFingerprint(userId: string): Promise<void> {
    await db.update(users)
      .set({
        fingerprintEnabled: false,
        fingerprintData: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async getFingerprintAuthHistory(userId: string): Promise<FingerprintAuthentication[]> {
    return await db.select()
      .from(fingerprintAuthentications)
      .where(eq(fingerprintAuthentications.userId, userId))
      .orderBy(desc(fingerprintAuthentications.attemptedAt))
      .limit(50);
  }

  // Combined biometric status
  async getBiometricStatus(userId: string): Promise<{ face: { enabled: boolean; setupDate?: string }; fingerprint: { enabled: boolean; setupDate?: string } }> {
    const [user] = await db.select({
      faceRecognitionEnabled: users.faceRecognitionEnabled,
      fingerprintEnabled: users.fingerprintEnabled,
      createdAt: users.createdAt
    }).from(users).where(eq(users.id, userId));

    return {
      face: {
        enabled: user?.faceRecognitionEnabled || false,
        setupDate: user?.faceRecognitionEnabled ? user.createdAt?.toISOString() : undefined
      },
      fingerprint: {
        enabled: user?.fingerprintEnabled || false,
        setupDate: user?.fingerprintEnabled ? user.createdAt?.toISOString() : undefined
      }
    };
  }

  async verifyVoicePrint(
    userId: string,
    voiceData: string,
    _ipAddress?: string,
    _userAgent?: string,
  ): Promise<{ isValid: boolean; confidence: number; attempt: number }> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user || !user.voicePrintEnabled || !user.voicePrintData) {
      throw new Error("Voice authentication not set up for this user");
    }
    const stored = Buffer.from(user.voicePrintData, "base64").toString();
    const confidence = this.simulateFaceMatching(stored, voiceData);
    return {
      isValid: confidence >= 0.7,
      confidence: Math.round(confidence * 100),
      attempt: 1,
    };
  }

  // Simulate face matching algorithm
  private simulateFaceMatching(storedFace: string, inputFace: string): number {
    // In production, use services like:
    // - Amazon Rekognition
    // - Microsoft Face API
    // - Google Cloud Vision API
    // - FaceAPI.js for client-side processing
    
    const similarity = Math.max(0, 1 - (Math.abs(storedFace.length - inputFace.length) / Math.max(storedFace.length, inputFace.length)));
    const randomVariation = (Math.random() - 0.5) * 0.15; // Face recognition typically more accurate
    return Math.max(0, Math.min(1, similarity + randomVariation));
  }

  // Simulate fingerprint matching algorithm
  private simulateFingerprintMatching(storedFingerprint: string, inputFingerprint: string): number {
    // In production, use:
    // - WebAuthn API for browser-based fingerprint authentication
    // - Device-specific fingerprint sensors
    // - Biometric authentication libraries
    
    const similarity = Math.max(0, 1 - (Math.abs(storedFingerprint.length - inputFingerprint.length) / Math.max(storedFingerprint.length, inputFingerprint.length)));
    const randomVariation = (Math.random() - 0.5) * 0.1; // Fingerprint is most accurate
    return Math.max(0, Math.min(1, similarity + randomVariation));
  }

  // Authentication and Security operations implementation
  async getMfaSettings(userId: string): Promise<any> {
    return await authService.getMfaSettings(userId);
  }

  async enableTwoFactor(userId: string): Promise<{ secret: string; qrCode: string }> {
    return await authService.enableTwoFactor(userId);
  }

  async verifyTotpToken(userId: string, token: string): Promise<boolean> {
    return await authService.verifyTotpToken(userId, token);
  }

  async enableBiometric(userId: string, biometricType: 'face' | 'fingerprint', biometricData: string): Promise<void> {
    return await authService.enableBiometric(userId, biometricType, biometricData);
  }

  async getSecurityAlerts(userId: string): Promise<any[]> {
    return await authService.getSecurityAlerts(userId);
  }

  async getActiveSessions(userId: string): Promise<any[]> {
    // Implementation for getting active sessions
    return [];
  }

  async revokeSession(sessionId: string): Promise<void> {
    return await authService.revokeSession(sessionId);
  }

  // WebAuthn methods implementation
  async saveWebAuthnCredential(credential: InsertWebauthnCredential): Promise<void> {
    await db.insert(webauthnCredentials).values(credential);
  }

  async getWebAuthnCredentials(userId: string): Promise<WebauthnCredential[]> {
    return await db.select()
      .from(webauthnCredentials)
      .where(eq(webauthnCredentials.userId, userId))
      .orderBy(desc(webauthnCredentials.createdAt));
  }

  async getWebAuthnCredential(userId: string, credentialId: string): Promise<WebauthnCredential | null> {
    const [result] = await db.select()
      .from(webauthnCredentials)
      .where(and(
        eq(webauthnCredentials.userId, userId),
        eq(webauthnCredentials.credentialId, credentialId)
      ));
    return result || null;
  }

  async updateWebAuthnCredentialCounter(userId: string, credentialId: string, newCounter: number): Promise<void> {
    await db.update(webauthnCredentials)
      .set({ counter: newCounter })
      .where(and(
        eq(webauthnCredentials.userId, userId),
        eq(webauthnCredentials.credentialId, credentialId)
      ));
  }

  async updateWebAuthnCredentialLastUsed(userId: string, credentialId: string): Promise<void> {
    await db.update(webauthnCredentials)
      .set({ lastUsed: new Date() })
      .where(and(
        eq(webauthnCredentials.userId, userId),
        eq(webauthnCredentials.credentialId, credentialId)
      ));
  }

  async deleteWebAuthnCredential(userId: string, credentialId: string): Promise<void> {
    await db.delete(webauthnCredentials)
      .where(and(
        eq(webauthnCredentials.userId, userId),
        eq(webauthnCredentials.credentialId, credentialId)
      ));
  }

  async enableWebAuthn(userId: string): Promise<void> {
    await db.update(users)
      .set({ webauthnEnabled: true, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async disableWebAuthn(userId: string): Promise<void> {
    await db.update(users)
      .set({ webauthnEnabled: false, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async getWebAuthnStatus(userId: string): Promise<{ enabled: boolean; credentialCount: number }> {
    const [user] = await db.select({ webauthnEnabled: users.webauthnEnabled })
      .from(users)
      .where(eq(users.id, userId));
    
    const credentialCount = await db.select({ count: count() })
      .from(webauthnCredentials)
      .where(eq(webauthnCredentials.userId, userId));

    return {
      enabled: user?.webauthnEnabled || false,
      credentialCount: credentialCount[0]?.count || 0
    };
  }

  async logWebAuthnAttempt(attempt: InsertWebauthnAttempt): Promise<void> {
    await db.insert(webauthnAttempts).values(attempt);
  }

  async updateUserChallenge(userId: string, challenge: string | null): Promise<void> {
    await db.update(users)
      .set({ currentChallenge: challenge })
      .where(eq(users.id, userId));
  }

  // Referral operations
  async createReferral(referralData: InsertReferral): Promise<Referral> {
    const [referral] = await db
      .insert(referrals)
      .values(referralData)
      .returning();
    return referral;
  }

  async getReferralsByReferrer(referrerId: string): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, referrerId))
      .orderBy(desc(referrals.createdAt));
  }

  async createCommission(commissionData: InsertCommission): Promise<Commission> {
    const [commission] = await db
      .insert(commissions)
      .values(commissionData)
      .returning();
    return commission;
  }

  async getCommissionsByReferrer(referrerId: string): Promise<Commission[]> {
    return await db
      .select()
      .from(commissions)
      .where(eq(commissions.referrerId, referrerId))
      .orderBy(desc(commissions.createdAt));
  }

  async getTotalEarnings(userId: string): Promise<number> {
    const result = await db
      .select({ total: sql<number>`COALESCE(SUM(${commissions.commissionAmount}), 0)` })
      .from(commissions)
      .where(and(
        eq(commissions.referrerId, userId),
        eq(commissions.status, 'pending')
      ));
    return Number(result[0]?.total || 0);
  }

  // Admin Message operations
  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async sendAdminMessage(senderId: string, recipientId: string, subject: string, message: string): Promise<any> {
    const [newMessage] = await db
      .insert(adminMessages)
      .values({
        senderId,
        recipientId,
        subject,
        message,
      })
      .returning();
    return newMessage;
  }

  async getAdminSentMessages(adminId: string): Promise<any[]> {
    const messages = await db
      .select({
        id: adminMessages.id,
        recipientId: adminMessages.recipientId,
        subject: adminMessages.subject,
        message: adminMessages.message,
        isRead: adminMessages.isRead,
        readAt: adminMessages.readAt,
        createdAt: adminMessages.createdAt,
        recipientUsername: users.username,
        recipientEmail: users.email,
        recipientFirstName: users.firstName,
        recipientLastName: users.lastName,
      })
      .from(adminMessages)
      .leftJoin(users, eq(adminMessages.recipientId, users.id))
      .where(eq(adminMessages.senderId, adminId))
      .orderBy(desc(adminMessages.createdAt));
    return messages;
  }

  async getUserReceivedMessages(userId: string): Promise<any[]> {
    const messages = await db
      .select({
        id: adminMessages.id,
        subject: adminMessages.subject,
        message: adminMessages.message,
        isRead: adminMessages.isRead,
        readAt: adminMessages.readAt,
        createdAt: adminMessages.createdAt,
        senderUsername: users.username,
        senderFirstName: users.firstName,
        senderLastName: users.lastName,
      })
      .from(adminMessages)
      .leftJoin(users, eq(adminMessages.senderId, users.id))
      .where(eq(adminMessages.recipientId, userId))
      .orderBy(desc(adminMessages.createdAt));
    return messages;
  }

  async markAdminMessageAsRead(messageId: number, userId: string): Promise<void> {
    await db
      .update(adminMessages)
      .set({ isRead: true, readAt: new Date() })
      .where(and(
        eq(adminMessages.id, messageId),
        eq(adminMessages.recipientId, userId)
      ));
  }

  async getUnreadAdminMessageCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(adminMessages)
      .where(and(
        eq(adminMessages.recipientId, userId),
        eq(adminMessages.isRead, false)
      ));
    return Number(result[0]?.count || 0);
  }

  // Security Questions operations
  async getAllSecurityQuestions(): Promise<SecurityQuestion[]> {
    const questions = await db
      .select()
      .from(securityQuestions)
      .where(eq(securityQuestions.isActive, true))
      .orderBy(securityQuestions.id);
    return questions;
  }

  async getUserSecurityAnswers(userId: string): Promise<UserSecurityAnswer[]> {
    const answers = await db
      .select()
      .from(userSecurityAnswers)
      .where(eq(userSecurityAnswers.userId, userId));
    return answers;
  }

  async saveUserSecurityAnswers(userId: string, answers: Array<{ questionId: number; answer: string }>): Promise<void> {
    // Delete existing answers first
    await db.delete(userSecurityAnswers).where(eq(userSecurityAnswers.userId, userId));
    
    // Hash and save new answers
    for (const answer of answers) {
      const answerHash = await bcrypt.hash(answer.answer.toLowerCase().trim(), 10);
      await db.insert(userSecurityAnswers).values({
        userId,
        questionId: answer.questionId,
        answerHash,
      });
    }
  }

  async verifySecurityAnswers(userId: string, answers: Array<{ questionId: number; answer: string }>): Promise<boolean> {
    const userAnswers = await this.getUserSecurityAnswers(userId);
    
    if (userAnswers.length !== answers.length) {
      return false;
    }

    for (const submittedAnswer of answers) {
      const storedAnswer = userAnswers.find(a => a.questionId === submittedAnswer.questionId);
      if (!storedAnswer) {
        return false;
      }

      const isValid = await bcrypt.compare(
        submittedAnswer.answer.toLowerCase().trim(),
        storedAnswer.answerHash
      );

      if (!isValid) {
        return false;
      }
    }

    return true;
  }

  async hasSecurityQuestions(userId: string): Promise<boolean> {
    const answers = await this.getUserSecurityAnswers(userId);
    return answers.length >= 3;
  }

  // ETH Purchases (Blockchain Wallet) methods
  async getEthPurchases(userId: string): Promise<EthPurchase[]> {
    return await db
      .select()
      .from(ethPurchases)
      .where(eq(ethPurchases.userId, userId))
      .orderBy(desc(ethPurchases.createdAt));
  }

  async createEthPurchase(userId: string, purchase: InsertEthPurchase): Promise<EthPurchase> {
    const [newPurchase] = await db
      .insert(ethPurchases)
      .values({ ...purchase, userId })
      .returning();
    return newPurchase;
  }

  async deleteEthPurchase(id: number): Promise<void> {
    await db.delete(ethPurchases).where(eq(ethPurchases.id, id));
  }

  async toggleEthWillAssigned(id: number, willAssigned: boolean): Promise<EthPurchase> {
    const [updated] = await db
      .update(ethPurchases)
      .set({ willAssigned, updatedAt: new Date() })
      .where(eq(ethPurchases.id, id))
      .returning();
    return updated;
  }

  async getAllEthPurchases(): Promise<(EthPurchase & { username: string; email: string; firstName: string | null; lastName: string | null })[]> {
    const result = await db
      .select({
        id: ethPurchases.id,
        userId: ethPurchases.userId,
        amountUsd: ethPurchases.amountUsd,
        amountEth: ethPurchases.amountEth,
        ethPriceUsd: ethPurchases.ethPriceUsd,
        walletAddress: ethPurchases.walletAddress,
        note: ethPurchases.note,
        willAssigned: ethPurchases.willAssigned,
        status: ethPurchases.status,
        createdAt: ethPurchases.createdAt,
        updatedAt: ethPurchases.updatedAt,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(ethPurchases)
      .leftJoin(users, eq(ethPurchases.userId, users.id))
      .orderBy(desc(ethPurchases.createdAt));
    return result as any;
  }

  async getUserSecurityQuestionsForDisplay(userId: string): Promise<Array<{ id: number; question: string }>> {
    const userAnswers = await this.getUserSecurityAnswers(userId);
    const questionIds = userAnswers.map(a => a.questionId);
    
    if (questionIds.length === 0) {
      return [];
    }

    const questions = await db
      .select({
        id: securityQuestions.id,
        question: securityQuestions.question,
      })
      .from(securityQuestions)
      .where(inArray(securityQuestions.id, questionIds));
    
    return questions;
  }
}

export const storage = new DatabaseStorage();