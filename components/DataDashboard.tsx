import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { StatusBar } from "expo-status-bar";

type Role = "caregiver" | "patient";

type MetricCard = {
  title: string;
  value: string;
  note: string;
  accent: string;
};

type DashboardConfig = {
  badge: string;
  badgeDot: string;
  heading: string;
  subheading: string;
  ringLabel: string;
  ringValue: string;
  ringUnit: string;
  primaryLabel: string;
  primaryValue: string;
  primaryNote: string;
  secondaryLabel: string;
  secondaryValue: string;
  secondaryNote: string;
  cards: MetricCard[];
};

const ROLE_CONFIG: Record<Role, DashboardConfig> = {
  caregiver: {
    badge: "照護者模式",
    badgeDot: "#FFB36B",
    heading: "數據儀表板",
    subheading: "翻身、尿溼與廁所導航即時掌握",
    ringLabel: "翻身數據",
    ringValue: "18",
    ringUnit: "次",
    primaryLabel: "今日目標",
    primaryValue: "18 / 24 次",
    primaryNote: "距離下次提醒約 12 分鐘",
    secondaryLabel: "照護重點",
    secondaryValue: "夜間 2 次完成",
    secondaryNote: "系統已標示高風險時段",
    cards: [
      {
        title: "尿溼數據",
        value: "2 次",
        note: "較昨日 -1",
        accent: "#56CFE1",
      },
      {
        title: "廁所導航",
        value: "2 分 10 秒",
        note: "最近路線可用",
        accent: "#FFB36B",
      },
    ],
  },
  patient: {
    badge: "患者模式",
    badgeDot: "#56CFE1",
    heading: "數據儀表板",
    subheading: "運動、尿溼與廁所導航一頁整合",
    ringLabel: "運動時間",
    ringValue: "22",
    ringUnit: "分",
    primaryLabel: "今日目標",
    primaryValue: "22 / 30 分鐘",
    primaryNote: "還差 8 分鐘完成今日運動",
    secondaryLabel: "目前節奏",
    secondaryValue: "穩定維持中",
    secondaryNote: "完成後會自動進入下一段引導",
    cards: [
      {
        title: "尿溼數據",
        value: "1 次",
        note: "較昨日持平",
        accent: "#56CFE1",
      },
      {
        title: "廁所導航",
        value: "1 分 45 秒",
        note: "就近地點已連線",
        accent: "#FFB36B",
      },
    ],
  },
};

const DataDashboard = () => {
  const [role, setRole] = useState<Role>("caregiver");
  const config = useMemo(() => ROLE_CONFIG[role], [role]);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.badgeRow}>
            <View style={[styles.badgeDot, { backgroundColor: config.badgeDot }]} />
            <Text style={styles.badgeText}>{config.badge}</Text>
          </View>
          <Text style={styles.title}>{config.heading}</Text>
          <Text style={styles.subtitle}>{config.subheading}</Text>
        </View>

        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setRole("caregiver")}
            style={({ pressed }) => [
              styles.segmentButton,
              role === "caregiver" && styles.segmentButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                role === "caregiver" && styles.segmentTextActive,
              ]}
            >
              照護者
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setRole("patient")}
            style={({ pressed }) => [
              styles.segmentButton,
              role === "patient" && styles.segmentButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                role === "patient" && styles.segmentTextActive,
              ]}
            >
              尿失禁患者
            </Text>
          </Pressable>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.heroLabel}>{config.ringLabel}</Text>
            <View style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>即時</Text>
            </View>
          </View>

          <View style={styles.heroBody}>
            <View style={styles.ringWrap}>
              <View style={styles.ringOuter} />
              <View style={styles.ringInner} />
              <View style={styles.ringTextLayer}>
                <Text style={styles.ringValue}>{config.ringValue}</Text>
                <Text style={styles.ringUnit}>{config.ringUnit}</Text>
              </View>
            </View>

            <View style={styles.heroMetrics}>
              <View style={styles.metricBlock}>
                <Text style={styles.metricLabel}>{config.primaryLabel}</Text>
                <Text style={styles.metricValue}>{config.primaryValue}</Text>
                <Text style={styles.metricNote}>{config.primaryNote}</Text>
              </View>

              <View style={styles.metricBlock}>
                <Text style={styles.metricLabel}>{config.secondaryLabel}</Text>
                <Text style={styles.metricValueSmall}>{config.secondaryValue}</Text>
                <Text style={styles.metricNote}>{config.secondaryNote}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.gridRow}>
          {config.cards.map((card) => (
            <View key={card.title} style={styles.gridCard}>
              <Text style={styles.gridTitle}>{card.title}</Text>
              <Text style={styles.gridValue}>{card.value}</Text>
              <Text style={[styles.gridNote, { color: card.accent }]}>
                {card.note}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 118,
    gap: 12,
  },
  header: {
    gap: 6,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#E0F2FE",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  badgeText: {
    color: "#1D4ED8",
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    color: "#111827",
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  subtitle: {
    color: "#4B5563",
    fontSize: 13,
    lineHeight: 18,
  },
  segmentRow: {
    flexDirection: "row",
    gap: 10,
  },
  segmentButton: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  segmentButtonActive: {
    backgroundColor: "#DBEAFE",
    borderColor: "#60A5FA",
  },
  segmentText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "600",
  },
  segmentTextActive: {
    color: "#1D4ED8",
  },
  pressed: {
    opacity: 0.88,
  },
  heroCard: {
    borderRadius: 26,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 12,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroLabel: {
    color: "#1F2937",
    fontSize: 12,
    fontWeight: "700",
  },
  liveBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#E0F2FE",
  },
  liveBadgeText: {
    color: "#1D4ED8",
    fontSize: 10,
    fontWeight: "700",
  },
  heroBody: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  ringWrap: {
    width: 112,
    height: 112,
    justifyContent: "center",
    alignItems: "center",
  },
  ringOuter: {
    position: "absolute",
    width: 112,
    height: 112,
    borderRadius: 999,
    backgroundColor: "#DBEAFE",
    borderWidth: 1,
    borderColor: "#93C5FD",
  },
  ringInner: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  ringTextLayer: {
    alignItems: "center",
    justifyContent: "center",
  },
  ringValue: {
    color: "#1F2937",
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 34,
  },
  ringUnit: {
    color: "#6B7280",
    fontSize: 11,
    fontWeight: "600",
  },
  heroMetrics: {
    flex: 1,
    gap: 10,
  },
  metricBlock: {
    gap: 2,
  },
  metricLabel: {
    color: "#6B7280",
    fontSize: 11,
    fontWeight: "500",
  },
  metricValue: {
    color: "#111827",
    fontSize: 24,
    fontWeight: "700",
  },
  metricValueSmall: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "700",
  },
  metricNote: {
    color: "#4B5563",
    fontSize: 12,
    lineHeight: 16,
  },
  gridRow: {
    flexDirection: "row",
    gap: 10,
  },
  gridCard: {
    flex: 1,
    padding: 14,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  gridTitle: {
    color: "#1F2937",
    fontSize: 11,
    fontWeight: "700",
  },
  gridValue: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "700",
  },
  gridNote: {
    fontSize: 12,
    lineHeight: 16,
  },
});

export default DataDashboard;
