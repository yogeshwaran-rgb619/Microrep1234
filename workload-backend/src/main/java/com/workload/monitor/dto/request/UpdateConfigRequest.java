package com.workload.monitor.dto.request;
import jakarta.validation.constraints.NotBlank;

public class UpdateConfigRequest {
    @NotBlank(message = "Config value is required")
    private String configValue;
    private String description;

    public UpdateConfigRequest(
    		//This method is for Update configuration request
    		) {}
    public String getConfigValue() { return configValue; }
    public void setConfigValue(String configValue) { this.configValue = configValue; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
