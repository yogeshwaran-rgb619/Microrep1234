package com.workload.monitor.dto.response;
import java.time.LocalDate;

public class HeatMapResponse {
    private String employeeName;
    private LocalDate date;
    private int stressLevel;

    public HeatMapResponse() {}
    public HeatMapResponse(String employeeName, LocalDate date, int stressLevel) {
        this.employeeName = employeeName; this.date = date; this.stressLevel = stressLevel;
    }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public int getStressLevel() { return stressLevel; }
    public void setStressLevel(int stressLevel) { this.stressLevel = stressLevel; }
}
