package com.workload.monitor.dto.request;
import jakarta.validation.constraints.Email;

public class UpdateUserRequest {
    private String fullName;
    @Email(message = "Valid email required")
    private String email;
    private Long reportingManagerId;

    public UpdateUserRequest(
    		//This method is for Update user request
    		) {}
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Long getReportingManagerId() { return reportingManagerId; }
    public void setReportingManagerId(Long reportingManagerId) { this.reportingManagerId = reportingManagerId; }
}
