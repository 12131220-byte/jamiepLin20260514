import {
    Pose,
    PostureType,
    UnifiedPostureResult
} from "@/types/types";
import { detectLyingPosture } from "./lying-pose-detector";
import { detectSittingPosture } from "./sitting-pose-detector";
import { detectStandingPosture } from "./standing-pose-detector";

/**
 * 統一的姿勢分析器
 * 同時檢測坐、站、躺三種姿勢，並判定最可能的姿勢類型
 */
export function analyzePosture(pose: Pose): UnifiedPostureResult {

  // 呼叫各姿勢檢測器
  const lyingResult = detectLyingPosture(pose);
  const sittingResult = detectSittingPosture(pose);
  const standingResult = detectStandingPosture(pose);

  const lyingScore = lyingResult.isLying ? lyingResult.confidence : 0;
  const sittingScore = sittingResult.isSitting ? sittingResult.confidence : 0;
  const standingScore = standingResult.isStanding ? standingResult.confidence : 0;

  // 決定最可能的姿勢類型
  let primaryPosture = PostureType.UNKNOWN;
  let maxScore = 0;

  if (lyingScore > maxScore) {
    primaryPosture = PostureType.LYING;
    maxScore = lyingScore;
  }
  if (sittingScore > maxScore) {
    primaryPosture = PostureType.SITTING;
    maxScore = sittingScore;
  }
  if (standingScore > maxScore) {
    primaryPosture = PostureType.STANDING;
    maxScore = standingScore;
  }

  // 計算綜合評分（基於最可能的姿勢）
  const overallScore = maxScore;

  return {
    postureType: primaryPosture,
    detectedPostures: {
      sitting: sittingResult,
      standing: standingResult,
      lying: lyingResult,
    },
    primaryPosture,
    overallScore,
  };
}

/**
 * 獲取統一的姿勢描述
 */
export function getPostureDescription(result: UnifiedPostureResult): string {
  switch (result.primaryPosture) {
    case PostureType.SITTING:
      return result.detectedPostures.sitting?.isProperPosture
        ? "坐姿正確 ✓"
        : "坐姿需要改進 ⚠";
    case PostureType.STANDING:
      return result.detectedPostures.standing?.isProperPosture
        ? "站姿正確 ✓"
        : "站姿需要改進 ⚠";
    case PostureType.LYING:
      return result.detectedPostures.lying?.isProperPosture
        ? "躺姿正確 ✓"
        : "躺姿需要改進 ⚠";
    default:
      return "未檢測到姿勢";
  }
}

/**
 * 獲取統一的反饋信息
 */
export function getUnifiedFeedback(result: UnifiedPostureResult): string[] {
  const feedback: string[] = [];

  const detectedCount = [
    result.detectedPostures.sitting?.isSitting,
    result.detectedPostures.standing?.isStanding,
    result.detectedPostures.lying?.isLying,
  ].filter(Boolean).length;

  if (detectedCount === 0) {
    return ["無法檢測到清晰的姿勢，請調整位置或光線"];
  }

  // 添加主要姿勢的反饋
  switch (result.primaryPosture) {
    case PostureType.SITTING:
      feedback.push(...(result.detectedPostures.sitting?.postureFeedback || []));
      break;
    case PostureType.STANDING:
      feedback.push(...(result.detectedPostures.standing?.postureFeedback || []));
      break;
    case PostureType.LYING:
      feedback.push(...(result.detectedPostures.lying?.postureFeedback || []));
      break;
  }

  return feedback;
}
