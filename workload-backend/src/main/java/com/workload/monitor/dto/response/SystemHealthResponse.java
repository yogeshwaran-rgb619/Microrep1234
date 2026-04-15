package com.workload.monitor.dto.response;
import java.time.LocalDateTime;

public class SystemHealthResponse {
    private String status;
    private long totalUsers;
    private long activeUsers;
    private long entriesToday;
    private LocalDateTime lastLoginTime;

    public SystemHealthResponse(
    		//This method is for System health response
    		) {}
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
    public long getActiveUsers() { return activeUsers; }
    public void setActiveUsers(long activeUsers) { this.activeUsers = activeUsers; }
    public long getEntriesToday() { return entriesToday; }
    public void setEntriesToday(long entriesToday) { this.entriesToday = entriesToday; }
    public LocalDateTime getLastLoginTime() { return lastLoginTime; }
    public void setLastLoginTime(LocalDateTime lastLoginTime) { this.lastLoginTime = lastLoginTime; }
}
