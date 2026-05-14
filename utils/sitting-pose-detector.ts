import {
  BodyPartIndex,
  KeyPoint,
  Pose,
  SittingPostureResult,
} from "@/types/types";
import {
  arePointsVisible,
  calculateAngle
} from "./geometry";

/**
 * 坐姿檢測和分析模塊
 * 根據身體關鍵點檢測是否為坐姿，並評估坐姿質量
 */

/**
 * 檢測是否為坐姿的標準：
 * 1. 臀部在膝蓋上方（Y軸位置）
 * 2. 臀部到膝蓋的距離小於臀部到肩膀的距離
 * 3. 膝蓋彎曲角度在 70-110 度之間
 */
export function detectSittingPosture(pose: Pose): SittingPostureResult {
  // 定義關鍵點
  const leftHip = pose[BodyPartIndex.LEFT_HIP] as KeyPoint | undefined;
  const rightHip = pose[BodyPartIndex.RIGHT_HIP] as KeyPoint | undefined;
  const leftKnee = pose[BodyPartIndex.LEFT_KNEE] as KeyPoint | undefined;
  const rightKnee = pose[BodyPartIndex.RIGHT_KNEE] as KeyPoint | undefined;
  const leftAnkle = pose[BodyPartIndex.LEFT_ANKLE] as KeyPoint | undefined;
  const rightAnkle = pose[BodyPartIndex.RIGHT_ANKLE] as KeyPoint | undefined;
  const leftShoulder = pose[BodyPartIndex.LEFT_SHOULDER] as
    | KeyPoint
    | undefined;
  const rightShoulder = pose[BodyPartIndex.RIGHT_SHOULDER] as
    | KeyPoint
    | undefined;

  // 初始化結果對象
  const result: SittingPostureResult = {
    isSitting: false,
    confidence: 0,
    backAngle: null,
    kneeAngle: null,
    hipAngle: null,
    isProperPosture: false,
    postureFeedback: [],
    scores: {
      backAngleScore: 0,
      kneeAngleScore: 0,
      hipPositionScore: 0,
      feetPositionScore: 0,
    },
  };

  // 檢查關鍵點的可見度
  const essentialPoints = [
    leftHip,
    rightHip,
    leftKnee,
    rightKnee,
    leftAnkle,
    rightAnkle,
  ];

  if (!arePointsVisible(essentialPoints, 0.5)) {
    result.postureFeedback.push(
      "無法檢測到足夠的身體部位，請確保整個身體在鏡頭範圍內",
    );
    return result;
  }

  // 計算平均臀部和膝蓋位置
  const avgHipY = ((leftHip?.y || 0) + (rightHip?.y || 0)) / 2;
  const avgHipX = ((leftHip?.x || 0) + (rightHip?.x || 0)) / 2;
  const avgKneeY = ((leftKnee?.y || 0) + (rightKnee?.y || 0)) / 2;
  const avgKneeX = ((leftKnee?.x || 0) + (rightKnee?.x || 0)) / 2;
  const avgAnkleY = ((leftAnkle?.y || 0) + (rightAnkle?.y || 0)) / 2;

  // 先用膝蓋角度粗判斷，避免站姿（膝蓋接近伸直）被誤判為坐姿。
  const leftKneeAngleForDetection = calculateAngle(leftHip!, leftKnee!, leftAnkle!);
  const rightKneeAngleForDetection = calculateAngle(rightHip!, rightKnee!, rightAnkle!);
  const avgKneeAngleForDetection =
    (leftKneeAngleForDetection + rightKneeAngleForDetection) / 2;

  // 檢查臀部是否在膝蓋上方（坐姿特性）
  const hipAboveKnee = avgHipY < avgKneeY;

  // 計算臀部到膝蓋的距離和臀部到肩膀的距離
  const hipToKneeDistance = Math.abs(avgHipY - avgKneeY);
  const shoulderY = ((leftShoulder?.y || 0) + (rightShoulder?.y || 0)) / 2;
  const hipToShoulderDistance = Math.abs(shoulderY - avgHipY);

  // 坐姿判定：臀部大致落在膝蓋上方，且膝蓋不要接近完全伸直
  // 這樣可以避免站姿因為臀膝位置接近而被誤判成坐姿
  // 重新測量後放寬判定標準：更寬的膝角、更寬鬆的各項門檻
  const isBentKnee = avgKneeAngleForDetection >= 65 && avgKneeAngleForDetection <= 160;
  const hipKneeRatio = hipToShoulderDistance > 0 ? hipToKneeDistance / hipToShoulderDistance : 0;
  const hipYCheck = avgHipY <= avgKneeY + 0.08;
  const hipToKneeCheck = hipToKneeDistance > 0.03;
  const ratioCheck = hipKneeRatio < 1.5;
  
  const isSittingRelationship = hipYCheck && hipToKneeCheck && ratioCheck && isBentKnee;
  // 移除嚴格的膝蓋角度限制，改以身體部位空間關係判定

  // 詳細的坐姿檢測診斷日誌 - 顯示每個條件的判定結果
  console.log("🔍 [坐姿檢測診斷]", {
    臀部在膝蓋上: hipAboveKnee,
    avgHipY: avgHipY.toFixed(4),
    avgKneeY: avgKneeY.toFixed(4),
    臀到膝距離: hipToKneeDistance.toFixed(4),
    臀到肩距離: hipToShoulderDistance.toFixed(4),
    距離比例: hipKneeRatio.toFixed(3),
    膝蓋角度: avgKneeAngleForDetection.toFixed(1),
    "臀到膝Δ<=0.08": hipYCheck ? "✓" : "✗",
    "臀到膝距>0.03": hipToKneeCheck ? "✓" : "✗",
    "比例<1.5": ratioCheck ? "✓" : "✗",
    "膝蓋65-160°": isBentKnee ? "✓" : "✗",
    坐姿判定: isSittingRelationship ? "✓ 是坐姿" : "✗ 非坐姿",
  });

  if (!isSittingRelationship) {
    result.postureFeedback.push("未檢測到坐姿，請坐在椅子上");
    result.isSitting = false;
    return result;
  }

  // 坐姿檢測成功
  result.isSitting = true;
  result.confidence = 0.85;

  // ===== 計算坐姿詳細指標 =====

  // 1. 計算膝蓋角度 (髖-膝-踝)
  if (leftKnee && leftHip && leftAnkle) {
    const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    const rightKneeAngle = calculateAngle(
      rightHip || leftHip,
      rightKnee || leftKnee,
      rightAnkle || leftAnkle,
    );
    result.kneeAngle = (leftKneeAngle + rightKneeAngle) / 2;

    // 評分：理想範圍 85-95 度
    const targetKneeAngle = 90;
    const kneeAngleDiff = Math.abs(result.kneeAngle - targetKneeAngle);
    result.scores.kneeAngleScore = Math.max(0, 1 - kneeAngleDiff / 45);

    if (Math.abs(result.kneeAngle - 90) > 20) {
      result.postureFeedback.push(
        `膝蓋角度不佳（${result.kneeAngle.toFixed(1)}°），應該在 85-95° 之間`,
      );
    }
  }

  // 2. 計算背部角度 (肩-髖-膝)
  // 這表示軀幹的傾斜度
  if (leftShoulder && leftHip && leftKnee) {
    const backAngle = calculateAngle(leftShoulder, leftHip, leftKnee);
    result.backAngle = 180 - backAngle; // 轉換為人體工程學角度

    // 評分：理想範圍 75-105 度（軀幹略向後傾）
    const targetBackAngle = 95;
    const backAngleDiff = Math.abs(result.backAngle - targetBackAngle);
    result.scores.backAngleScore = Math.max(0, 1 - backAngleDiff / 30);

    if (result.backAngle < 75 || result.backAngle > 105) {
      result.postureFeedback.push(
        `背部角度不佳（${result.backAngle.toFixed(1)}°），應該在 75-105° 之間`,
      );
    }
  }

  // 3. 評估臀部位置（是否接觸座位）
  // 通過檢查臀部是否是最低點
  result.scores.hipPositionScore =
    isSittingRelationship ? 0.9 : 0.5;

  if (result.scores.hipPositionScore < 0.65) {
    result.postureFeedback.push("臀部位置不佳，請確保臀部充分接觸座位");
  }

  // 4. 評估腳位置（是否著地）
  const feetBelowHip = avgAnkleY > avgHipY;
  const feetNearGround = avgAnkleY > avgKneeY * 0.95; // 腳踝在膝蓋附近或下方

  result.scores.feetPositionScore = feetBelowHip && feetNearGround ? 0.95 : 0.65;

  if (result.scores.feetPositionScore < 0.75) {
    result.postureFeedback.push("雙腳位置不佳，請確保雙腳著地");
  }

  // 5. 計算髖部角度（用於檢查軀幹與大腿的關係）
  if (leftShoulder && leftHip && leftKnee) {
    const hipAngleRaw = calculateAngle(leftShoulder, leftHip, leftKnee);
    result.hipAngle = hipAngleRaw;

    // 理想範圍：110-130 度（軀幹與大腿的角度應大於 90 度）
    if (result.hipAngle < 100) {
      result.postureFeedback.push("軀幹傾斜過度，請坐直");
    }
  }

  // ===== 綜合評估坐姿質量 =====
  const overallScore =
    (result.scores.backAngleScore +
      result.scores.kneeAngleScore +
      result.scores.hipPositionScore +
      result.scores.feetPositionScore) /
    4;

  result.isProperPosture = overallScore > 0.7;

  if (result.isProperPosture) {
    result.postureFeedback.push("✓ 坐姿良好，請保持這個姿勢");
  } else if (overallScore > 0.5) {
    result.postureFeedback.push("⚠ 坐姿尚可，但需要改進");
  } else {
    result.postureFeedback.push("✗ 坐姿不佳，請按照建議改正");
  }

  return result;
}

/**
 * 獲取坐姿評估的簡化文本描述
 */
export function getPostureSummary(result: SittingPostureResult): string {
  if (!result.isSitting) {
    return "未檢測到坐姿";
  }

  if (result.isProperPosture) {
    return "坐姿正確 ✓";
  } else {
    return "坐姿需要改進 ⚠";
  }
}

/**
 * 檢測坐姿時小腿是否離地抬起
 * 條件：1) 腳踝明顯高於初始位置
 *       2) 膝蓋有適度打開，但不需要整條腿伸直
 */
export function detectLegStretchInSittingPose(pose: Pose): boolean {
  const leftHip = pose[BodyPartIndex.LEFT_HIP] as KeyPoint | undefined;
  const rightHip = pose[BodyPartIndex.RIGHT_HIP] as KeyPoint | undefined;
  const leftKnee = pose[BodyPartIndex.LEFT_KNEE] as KeyPoint | undefined;
  const rightKnee = pose[BodyPartIndex.RIGHT_KNEE] as KeyPoint | undefined;
  const leftAnkle = pose[BodyPartIndex.LEFT_ANKLE] as KeyPoint | undefined;
  const rightAnkle = pose[BodyPartIndex.RIGHT_ANKLE] as KeyPoint | undefined;

  if (!leftHip || !rightHip || !leftKnee || !rightKnee || !leftAnkle || !rightAnkle) {
    return false;
  }

  if (
    leftHip.visibility < 0.5 ||
    rightHip.visibility < 0.5 ||
    leftKnee.visibility < 0.5 ||
    rightKnee.visibility < 0.5 ||
    leftAnkle.visibility < 0.5 ||
    rightAnkle.visibility < 0.5
  ) {
    return false;
  }

  // 計算平均臀部和腳踝高度
  const avgHipY = (leftHip.y + rightHip.y) / 2;
  const avgAnkleY = (leftAnkle.y + rightAnkle.y) / 2;

  // 計算膝蓋角度以確認雙腿是否伸直
  const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
  const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);

  // 平衡檢測標準：第一次容易觸發但不過於寬鬆，後續保持相對嚴格
  const ANKLE_LIFT_THRESHOLD = 0.01; // 調整至 1%（原 1.5%，更易觸發）
  const KNEE_ANGLE_THRESHOLD = 95; // 調整至 95°（原 105°，允許更多膝蓋彎曲）
  const ankleLift = avgHipY - avgAnkleY; // 正值表示腳踝相對臀部往上
  // 改為：若偵測到即時的小腿上抬位移（相較於上一幀），或達到較低的絕對抬起門檻，即視為小腿有提起變化
  // 使用模組級別的變數保存上一幀的平均腳踝 Y
  // debug log
  console.log("[SittingLegStretch] ankleLift=", ankleLift.toFixed(4), "leftKnee=", leftKneeAngle.toFixed(1), "rightKnee=", rightKneeAngle.toFixed(1));

  // 動態位移門檻：只要腳踝 Y 有往上移動超過此值就視為抬起（數值需依 camera scaling 調整）
  const ANKLE_DELTA_THRESHOLD = 0.004; // 調整至 0.4%（原 0.6%，更敏感）

  // prevAvgAnkleY 存放上一幀的平均腳踝 Y（模組級別）
  if (typeof (detectLegStretchInSittingPose as any).prevAvgAnkleY === "undefined") {
    (detectLegStretchInSittingPose as any).prevAvgAnkleY = null as number | null;
  }

  const prevAvgAnkleY = (detectLegStretchInSittingPose as any).prevAvgAnkleY as number | null;
  const delta = prevAvgAnkleY !== null ? prevAvgAnkleY - avgAnkleY : 0; // 正值表示腳踝往上移

  // 更新 prev 值供下一幀使用
  (detectLegStretchInSittingPose as any).prevAvgAnkleY = avgAnkleY;

  // 若偵測到瞬間位移（delta 超過門檻）就回傳 true
  if (delta > ANKLE_DELTA_THRESHOLD) {
    return true;
  }

  // 否則，保留原本的絕對抬起判定作為後備，兩側膝蓋角度都需符合要求
  const kneeAngleOk = leftKneeAngle > KNEE_ANGLE_THRESHOLD && rightKneeAngle > KNEE_ANGLE_THRESHOLD;
  return ankleLift > ANKLE_LIFT_THRESHOLD && kneeAngleOk;
}
