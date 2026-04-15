package com.workload.monitor.dto.response;

public class AuthResponse {
    private String token;
    private String role;
    private String fullName;
    private String email;
    private boolean firstLogin;

    public AuthResponse() {}
    public AuthResponse(String token, String role, String fullName, String email, boolean firstLogin) {
        this.token = token; this.role = role; this.fullName = fullName;
        this.email = email; this.firstLogin = firstLogin;
    }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public boolean isFirstLogin() { return firstLogin; }
    public void setFirstLogin(boolean firstLogin) { this.firstLogin = firstLogin; }
}
