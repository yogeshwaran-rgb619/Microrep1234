package com.workload.monitor.serviceImpl;

import com.workload.monitor.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);
    private final JavaMailSender mailSender;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendWelcomeEmail(String to, String username, String tempPassword) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject("Welcome to Workload Monitor");
            helper.setText("<p>Username: <b>" + username + "</b></p><p>Password: <b>" + tempPassword + "</b></p>", true);
            mailSender.send(message);
            log.info("Welcome email sent to {}", to);
        } catch (Exception ex) {
            log.error("Failed to send welcome email to {}: {}", to, ex.getMessage());
        }
    }

    @Override
    public void sendPasswordResetConfirmation(String to, String fullName) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject("Password Reset Successful");
            helper.setText("<p>Hello " + fullName + ",</p><p>Your password has been reset successfully.</p>", true);
            mailSender.send(message);
            log.info("Password reset confirmation sent to {}", to);
        } catch (Exception ex) {
            log.error("Failed to send password reset email to {}: {}", to, ex.getMessage());
        }
    }
}
