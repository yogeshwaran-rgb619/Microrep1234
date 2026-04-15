package com.workload.monitor.dto.response;

public class BurnoutDistributionResponse {
    private long low;
    private long medium;
    private long high;
    private long total;

    public BurnoutDistributionResponse() {}
    public BurnoutDistributionResponse(long low, long medium, long high, long total) {
        this.low = low; this.medium = medium; this.high = high; this.total = total;
    }
    public long getLow() { return low; }
    public void setLow(long low) { this.low = low; }
    public long getMedium() { return medium; }
    public void setMedium(long medium) { this.medium = medium; }
    public long getHigh() { return high; }
    public void setHigh(long high) { this.high = high; }
    public long getTotal() { return total; }
    public void setTotal(long total) { this.total = total; }
}
