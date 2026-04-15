// FILE: src/main/java/com/workload/monitor/util/BurnoutCalculator.java
package com.workload.monitor.util;

import com.workload.monitor.entity.WorkloadEntry;
import com.workload.monitor.enums.BurnoutLevel;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class BurnoutCalculator {

    private static final Logger log = LoggerFactory.getLogger(BurnoutCalculator.class);

    public static class BurnoutResult {
        private final BurnoutLevel level;
        private final String reason;
 
        public BurnoutResult(BurnoutLevel level, String reason) {
            this.level = level;
            this.reason = reason;
        }

        public BurnoutLevel getLevel() { return level; }
        public String getReason() { return reason; }
    }


    public BurnoutResult calculate(List<WorkloadEntry> entries, int maxHoursThreshold,
                                   int highStressThreshold, int windowDays, int consecutiveHighDays) {
        if (entries == null || entries.isEmpty()) {
            log.info("No entries found, returning LOW burnout.");
            return new BurnoutResult(BurnoutLevel.LOW,
                    "Insufficient data to assess burnout. Keep logging your daily workload.");
        }

        List<String> reasons = new ArrayList<>();

        // ── HIGH checks ──────────────────────────────────────────────────────────────
        int consecutive = countConsecutiveHighHoursDays(entries, maxHoursThreshold);
        if (consecutive >= consecutiveHighDays) {
            reasons.add("Worked more than " + maxHoursThreshold + " hours/day for "
                    + consecutive + " consecutive days");
            return new BurnoutResult(BurnoutLevel.HIGH, String.join("; ", reasons));
        }

        double avgStress = entries.stream()
                .filter(e -> e.getStressLevel() != null)
                .mapToInt(WorkloadEntry::getStressLevel)
                .average().orElse(0.0);
        if (avgStress > highStressThreshold) {
            reasons.add("Average stress level is " + String.format("%.1f", avgStress)
                    + " (threshold: " + highStressThreshold + ")");
            return new BurnoutResult(BurnoutLevel.HIGH, String.join("; ", reasons));
        }

        if (isStressTrendingUp(entries, 10)) {
            reasons.add("Stress level has been consistently trending upward for 10+ days");
            return new BurnoutResult(BurnoutLevel.HIGH, String.join("; ", reasons));
        }

        long highIntensityLast5 = entries.stream()
                .filter(e -> e.getEntryDate().isAfter(LocalDate.now().minusDays(5)))
                .filter(e -> "HIGH".equalsIgnoreCase(e.getWorkIntensity()))
                .count();
        if (highIntensityLast5 >= 3) {
            reasons.add("3 or more HIGH intensity days recorded in the last 5 days");
            return new BurnoutResult(BurnoutLevel.HIGH, String.join("; ", reasons));
        }

        // ── MEDIUM checks ────────────────────────────────────────────────────────────
        if (consecutive >= 3) {
            reasons.add("Worked more than " + maxHoursThreshold + " hours/day for "
                    + consecutive + " consecutive days");
            return new BurnoutResult(BurnoutLevel.MEDIUM, String.join("; ", reasons));
        }

        if (avgStress >= 6.0 && avgStress <= highStressThreshold) {
            reasons.add("Average stress level is " + String.format("%.1f", avgStress)
                    + " — moderate concern");
            return new BurnoutResult(BurnoutLevel.MEDIUM, String.join("; ", reasons));
        }

        boolean noLowRecoveryLast7 = entries.stream()
                .filter(e -> e.getEntryDate().isAfter(LocalDate.now().minusDays(7)))
                .noneMatch(e -> "LOW".equalsIgnoreCase(e.getWorkIntensity()));
        boolean mixedHighMedium = entries.stream()
                .filter(e -> e.getEntryDate().isAfter(LocalDate.now().minusDays(7)))
                .anyMatch(e -> "HIGH".equalsIgnoreCase(e.getWorkIntensity())
                        || "MEDIUM".equalsIgnoreCase(e.getWorkIntensity()));
        if (noLowRecoveryLast7 && mixedHighMedium) {
            reasons.add("No recovery (LOW intensity) days in the last 7 days with sustained HIGH/MEDIUM workload");
            return new BurnoutResult(BurnoutLevel.MEDIUM, String.join("; ", reasons));
        }

        // ── LOW ──────────────────────────────────────────────────────────────────────
        return new BurnoutResult(BurnoutLevel.LOW,
                "Workload appears balanced. Average stress: " + String.format("%.1f", avgStress)
                        + ". Keep maintaining healthy habits.");
    }

    private int countConsecutiveHighHoursDays(List<WorkloadEntry> entries, int threshold) {
        Map<LocalDate, Double> hoursByDate = entries.stream()
                .filter(e -> e.getWorkingHours() != null)
                .collect(Collectors.toMap(
                        WorkloadEntry::getEntryDate,
                        e -> e.getWorkingHours().doubleValue(),
                        Double::sum));

        List<LocalDate> sortedDates = hoursByDate.keySet().stream()
                .sorted(Comparator.reverseOrder())
                .collect(Collectors.toList());

        int consecutive = 0;
        LocalDate previous = null;
        for (LocalDate date : sortedDates) {
            if (hoursByDate.get(date) > threshold) {
                if (previous == null || previous.minusDays(1).equals(date)) {
                    consecutive++;
                    previous = date;
                } else {
                    break;
                }
            } else {
                break;
            }
        }
        return consecutive;
    }

    private boolean isStressTrendingUp(List<WorkloadEntry> entries, int minDays) {
        List<WorkloadEntry> sorted = entries.stream()
                .filter(e -> e.getStressLevel() != null)
                .sorted(Comparator.comparing(WorkloadEntry::getEntryDate))
                .collect(Collectors.toList());

        if (sorted.size() < minDays) return false;

        List<WorkloadEntry> recent = sorted.subList(sorted.size() - minDays, sorted.size());
        int trendingUpCount = 0;
        for (int i = 1; i < recent.size(); i++) {
            if (recent.get(i).getStressLevel() >= recent.get(i - 1).getStressLevel()) {
                trendingUpCount++;
            }
        }
        return trendingUpCount >= (minDays - 1) * 0.7;
    }
}
