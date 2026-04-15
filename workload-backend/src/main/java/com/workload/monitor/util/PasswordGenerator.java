// FILE: src/main/java/com/workload/monitor/util/PasswordGenerator.java
package com.workload.monitor.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.text.Normalizer;

@Component
public class PasswordGenerator {

    private static final String UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijklmnopqrstuvwxyz";
    private static final String DIGITS = "0123456789";
    private static final String SPECIAL = "@#$!%*?&";
    private static final String ALL = UPPER + LOWER + DIGITS + SPECIAL;
    private static final SecureRandom RANDOM = new SecureRandom();

    public String generate(int length) {
        if (length < 8) throw new IllegalArgumentException("Password length must be at least 8");
        StringBuilder password = new StringBuilder(length);
        password.append(UPPER.charAt(RANDOM.nextInt(UPPER.length())));
        password.append(LOWER.charAt(RANDOM.nextInt(LOWER.length())));
        password.append(DIGITS.charAt(RANDOM.nextInt(DIGITS.length())));
        password.append(SPECIAL.charAt(RANDOM.nextInt(SPECIAL.length())));
        for (int i = 4; i < length; i++) {
            password.append(ALL.charAt(RANDOM.nextInt(ALL.length())));
        }
        char[] chars = password.toString().toCharArray();
        for (int i = chars.length - 1; i > 0; i--) {
            int j = RANDOM.nextInt(i + 1);
            char temp = chars[i]; chars[i] = chars[j]; chars[j] = temp;
        }
        return new String(chars);
    }

    public String generateUsername(String fullName) {
        String normalized = Normalizer.normalize(fullName, Normalizer.Form.NFD)
                .replaceAll("[^\\x00-\\x7F]", "")
                .toLowerCase()
                .replaceAll("\\s+", ".")
                .replaceAll("[^a-z0-9.]", "");
        if (normalized.isEmpty()) normalized = "user";
        int suffix = 100 + RANDOM.nextInt(900);
        return normalized + suffix;
    }
}
