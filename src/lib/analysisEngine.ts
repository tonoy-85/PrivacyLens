
import { AddictionLevel, UserInput, AnalysisResult } from '../types';

export function calculateAddictionScore(input: UserInput): { score: number; level: AddictionLevel } {
  let score = 0;

  // Usage Hours
  if (input.hours === "More than 4 hours") score += 35;
  else if (input.hours === "3–4 hours") score += 20;
  else if (input.hours === "1–2 hours") score += 10;
  else score += 5;

  // Wake up check
  if (input.checkWakeUp === "Always") score += 25;
  else if (input.checkWakeUp === "Often") score += 15;
  else if (input.checkWakeUp === "Sometimes") score += 5;

  // Eating Usage
  if (input.eatingUsage === "Always") score += 20;
  else if (input.eatingUsage === "Often") score += 10;
  else if (input.eatingUsage === "Sometimes") score += 5;

  // Daily Posts
  if (input.dailyPosts === "More than 5") score += 20;
  else if (input.dailyPosts === "3–5") score += 10;
  
  // self-esteem
  if (input.selfEsteemEffect === "Strongly Agree" || input.selfEsteemEffect === "Agree") score += 10;

  // Normalize to 100
  const finalScore = Math.min(100, score);
  let level = AddictionLevel.LOW;
  if (finalScore > 70) level = AddictionLevel.HIGH;
  else if (finalScore > 40) level = AddictionLevel.MEDIUM;

  return { score: finalScore, level };
}

export function calculatePrivacyRisk(input: UserInput): number {
  let risk = 0;

  // Post frequency
  if (input.postFrequency === "Frequently") risk += 20;
  else if (input.postFrequency === "Sometimes") risk += 10;

  // Policy reading
  if (input.readPolicy === "Never") risk += 20;
  else if (input.readPolicy === "Rarely") risk += 10;

  // Knowing data use
  if (input.knowDataUse === "No") risk += 15;

  // App permissions
  if (input.appPermissions === "Always") risk += 20;
  else if (input.appPermissions === "Sometimes") risk += 10;

  // Settings changed
  if (input.settingsChanged === "No" || input.settingsChanged === "Not Sure") risk += 15;

  // Trust
  if (input.trustCompanies === "Yes" || input.trustCompanies === "Somewhat") risk += 10;

  return Math.min(100, risk);
}

export function generateStaticInsights(input: UserInput, addictionScore: number, privacyRisk: number): string[] {
  const insights = [];

  if (addictionScore > 60) {
    insights.push("High engagement with notifications and social triggers identified.");
  }
  if (privacyRisk > 50) {
    insights.push("Low awareness of platform data collection policies increases vulnerability.");
  }
  if (input.appPermissions === "Always" || input.appPermissions === "Sometimes") {
    insights.push("Permissive app access suggests potential data leakage to third parties.");
  }
  if (input.checkWakeUp === "Always") {
    insights.push("Social media has a high priority in your dopamine reward system.");
  }
  
  if (insights.length === 0) {
    insights.push("Healthy digital balance with moderate privacy awareness.");
  }

  return insights;
}
