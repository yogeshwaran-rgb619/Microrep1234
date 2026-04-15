package com.workload.monitor.dto.response;
import java.time.LocalDateTime;

public class LoginLogResponse {
    private Long id;
    private String email;
    private String fullName;
    private LocalDateTime loginTime;
    private String ipAddress;
    private String status;

    public LoginLogResponse(
    		// This method is for Login log response
    		) {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public LocalDateTime getLoginTime() { return loginTime; }
    public void setLoginTime(LocalDateTime loginTime) { this.loginTime = loginTime; }
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
