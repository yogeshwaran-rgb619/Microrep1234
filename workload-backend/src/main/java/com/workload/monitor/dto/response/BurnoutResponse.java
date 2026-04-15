package com.workload.monitor.dto.response;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BurnoutResponse {
    private Long userId;
    private String fullName;
    private String burnoutLevel;
    private String reason;
    private LocalDateTime calculatedAt;
    private LocalDate periodStart;
    private LocalDate periodEnd;

    public BurnoutResponse(
    		//Burnout response method
    		) {}
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getBurnoutLevel() { return burnoutLevel; }
    public void setBurnoutLevel(String burnoutLevel) { this.burnoutLevel = burnoutLevel; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public LocalDateTime getCalculatedAt() { return calculatedAt; }
    public void setCalculatedAt(LocalDateTime calculatedAt) { this.calculatedAt = calculatedAt; }
    public LocalDate getPeriodStart() { return periodStart; }
    public void setPeriodStart(LocalDate string) { this.periodStart = string; }
    public LocalDate getPeriodEnd() { return periodEnd; }
    public void setPeriodEnd(LocalDate periodEnd) { this.periodEnd = periodEnd; }
}
