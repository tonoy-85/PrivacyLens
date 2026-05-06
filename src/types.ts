
export enum AddictionLevel {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High"
}

export interface UserInput {
  age: string;
  gender: string;
  platform: string;
  hours: string;
  purpose: string;
  postFrequency: string;
  awareness: string;
  readPolicy: string;
  knowDataUse: string;
  settingsChanged: string;
  privacyConcern: string;
  privacyIssueFaced: string;
  appPermissions: string;
  stopDueToPrivacy: string;
  trustCompanies: string;
  dataSecurity: string;
  shareForFeatures: string;
  checkWakeUp: string;
  dailyPosts: string;
  eatingUsage: string;
  selfEsteemEffect: string;
}

export interface AnalysisResult {
  addictionScore: number; // 0-100
  addictionLevel: AddictionLevel;
  privacyRiskScore: number; // 0-100
  insights: string[];
  recommendations: string[];
}
