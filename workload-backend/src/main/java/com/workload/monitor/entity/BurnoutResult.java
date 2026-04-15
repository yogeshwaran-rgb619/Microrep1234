// FILE: src/main/java/com/workload/monitor/entity/BurnoutResult.java
package com.workload.monitor.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "burnout_results")
public class BurnoutResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "burnout_level", nullable = false, length = 20)
    private String burnoutLevel;

    @Column(name = "calculated_at", updatable = false)
    private LocalDateTime calculatedAt;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "period_start")
    private LocalDate periodStart;

    @Column(name = "period_end")
    private LocalDate periodEnd;

    @PrePersist
    protected void onCreate() { calculatedAt = LocalDateTime.now(); }

    public BurnoutResult(
    		// This method is for Burnout result
    		) {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getBurnoutLevel() { return burnoutLevel; }
    public void setBurnoutLevel(String burnoutLevel) { this.burnoutLevel = burnoutLevel; }
    public LocalDateTime getCalculatedAt() { return calculatedAt; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public LocalDate getPeriodStart() { return periodStart; }
    public void setPeriodStart(LocalDate periodStart) { this.periodStart = periodStart; }
    public LocalDate getPeriodEnd() { return periodEnd; }
    public void setPeriodEnd(LocalDate periodEnd) { this.periodEnd = periodEnd; }
}
