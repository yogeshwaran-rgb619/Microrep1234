package com.workload.monitor.dto.request;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class WorkloadEntryRequest {
    @NotNull(message = "Entry date is required")
    private LocalDate entryDate;

    @NotNull(message = "Working hours are required")
    @DecimalMin(value = "0.5", message = "Minimum working hours is 0.5")
    @DecimalMax(value = "24.0", message = "Maximum working hours is 24")
    private BigDecimal workingHours;

    @NotNull(message = "Stress level is required")
    @Min(value = 1, message = "Stress level minimum is 1")
    @Max(value = 10, message = "Stress level maximum is 10")
    private Integer stressLevel;

    @NotBlank(message = "Task category is required")
    private String taskCategory;

    @NotBlank(message = "Work intensity is required")
    private String workIntensity;

    public WorkloadEntryRequest(
    		// This method is for Workload entry request
    		) {}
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
}
