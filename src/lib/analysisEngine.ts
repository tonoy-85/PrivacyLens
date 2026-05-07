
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

  // Post frequency & Content
  if (input.postFrequency === "Frequently") risk += 15;
  else if (input.postFrequency === "Sometimes") risk += 8;

  // Policy reading & Awareness
  if (input.readPolicy === "Never") risk += 15;
  else if (input.readPolicy === "Rarely") risk += 10;
  
  if (input.awareness === "No") risk += 10;
  else if (input.awareness === "Maybe" || input.awareness === "Somewhat") risk += 5;

  // Knowing data use
  if (input.knowDataUse === "No") risk += 15;
  else if (input.knowDataUse === "Partially") risk += 8;

  // App permissions
  if (input.appPermissions === "Always") risk += 20;
  else if (input.appPermissions === "Sometimes") risk += 12;

  // Settings changed
  if (input.settingsChanged === "No" || input.settingsChanged === "Not Sure") risk += 10;

  // Trust & Security perception (Over-trusting is a risk factor)
  if (input.trustCompanies === "Yes") risk += 15;
  else if (input.trustCompanies === "Somewhat") risk += 10;
  
  if (input.dataSecurity === "Yes") risk += 10; // False sense of security

  // Willingness to trade data
  if (input.shareForFeatures === "Always") risk += 15;
  else if (input.shareForFeatures === "Sometimes") risk += 8;

  // Past incidents
  if (input.privacyIssueFaced === "Yes") risk += 20;

  return Math.min(100, risk);
}

export function generateStaticInsights(input: UserInput, addictionScore: number, privacyRisk: number): string[] {
  const insights = [];

  if (addictionScore > 70) {
    insights.push("Severe digital dependence. Social media usage significantly overrides primary daily activities.");
  } else if (addictionScore > 40) {
    insights.push("Moderate addiction risk. Noticeable patterns of compulsive checking habits.");
  }

  if (privacyRisk > 70) {
    insights.push("Critical privacy exposure. High descriptive data sharing combined with low oversight.");
  } else if (privacyRisk > 40) {
    insights.push("Elevated privacy risk. Reliance on default configurations and platform trust.");
  }

  if (input.privacyIssueFaced === "Yes") {
    insights.push("Historical data incidents indicate a pattern of active digital vulnerability.");
  }

  if (input.checkWakeUp === "Always") {
    insights.push("Instant dopamine seeking behavior observed upon waking.");
  }
  
  if (insights.length < 3) {
    insights.push("Proactive privacy steps like settings adjustments help mitigate typical risks.");
  }

  return insights.slice(0, 4);
}
