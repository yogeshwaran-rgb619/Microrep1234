// FILE: src/main/java/com/workload/monitor/entity/WorkloadEntry.java
package com.workload.monitor.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "workload_entries")
public class WorkloadEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "entry_date", nullable = false)
    private LocalDate entryDate;

    @Column(name = "working_hours", nullable = false, precision = 4, scale = 2)
    private BigDecimal workingHours;

    @Column(name = "stress_level", nullable = false)
    private Integer stressLevel;

    @Column(name = "task_category", nullable = false, length = 100)
    private String taskCategory;

    @Column(name = "work_intensity", nullable = false, length = 20)
    private String workIntensity;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }

    public WorkloadEntry(
    		// This method is for Workload entry
    		) {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDate getEntryDate() { return entryDate; }
    public void setEntryDate(LocalDate entryDate) { this.entryDate = entryDate; }
    public BigDecimal getWorkingHours() { return workingHours; }
    public void setWorkingHours(BigDecimal workingHours) { this.workingHours = workingHours; }
    public Integer getStressLevel() { return stressLevel; }
    public void setStressLevel(Integer stressLevel) { this.stressLevel = stressLevel; }
    public String getTaskCategory() { return taskCategory; }
    public void setTaskCategory(String taskCategory) { this.taskCategory = taskCategory; }
    public String getWorkIntensity() { return workIntensity; }
    public void setWorkIntensity(String workIntensity) { this.workIntensity = workIntensity; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
