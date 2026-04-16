package com.workload.monitor.service;

public interface EmailService {
    void sendWelcomeEmail(String to, String username, String tempPassword);
    void sendPasswordResetConfirmation(String to, String fullName);
}
