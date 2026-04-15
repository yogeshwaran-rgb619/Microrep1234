package com.workload.monitor.dto.response;
import java.time.LocalDate;

public class TeamAnalyticsResponse {
    private LocalDate date;
    private double averageHours;
    private double averageStress;
    private long entryCount;

    public TeamAnalyticsResponse() {}
    public TeamAnalyticsResponse(LocalDate date, double averageHours, double averageStress, long entryCount) {
        this.date = date; this.averageHours = averageHours;
        this.averageStress = averageStress; this.entryCount = entryCount;
    }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public double getAverageHours() { return averageHours; }
    public void setAverageHours(double averageHours) { this.averageHours = averageHours; }
    public double getAverageStress() { return averageStress; }
    public void setAverageStress(double averageStress) { this.averageStress = averageStress; }
    public long getEntryCount() { return entryCount; }
    public void setEntryCount(long entryCount) { this.entryCount = entryCount; }
}
