package com.workload.monitor.dto.response;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class WorkloadEntryResponse {
    private Long id;
    private Long userId;
    private String username;
    private LocalDate entryDate;
    private BigDecimal workingHours;
    private Integer stressLevel;
    private String taskCategory;
    private String workIntensity;
    private LocalDateTime createdAt;

    public WorkloadEntryResponse(
    		// This method is for Workload Entry Response
    		) {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public LocalDate getEntryDate() { return entryDate; }
    public void setEntryDate(LocalDate entryDate) { this.entryDate = entryDate; }
    public BigDecimal getWorkingHours() { return workingHours; }
    public void setWorkingHours(BigDecimal bigDecimal) { this.workingHours = bigDecimal; }
    public Integer getStressLevel() { return stressLevel; }
    public void setStressLevel(Integer stressLevel) { this.stressLevel = stressLevel; }
    public String getTaskCategory() { return taskCategory; }
    public void setTaskCategory(String taskCategory) { this.taskCategory = taskCategory; }
    public String getWorkIntensity() { return workIntensity; }
    public void setWorkIntensity(String workIntensity) { this.workIntensity = workIntensity; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
