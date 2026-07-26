package com.company.inventory.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

@Component
public class JwtUtil {

    private static final Logger log = LoggerFactory.getLogger(JwtUtil.class);

    private final SecretKey key;
    private final long expirationMs;

    public JwtUtil(@Value("${app.jwt.secret}") String secret,
                   @Value("${app.jwt.expiration-ms}") long expirationMs) {
        this.key = Keys.hmacShaKeyFor(Base64.getDecoder().decode(secret));
        this.expirationMs = expirationMs;
        log.info("[JwtUtil] Initialized with expirationMs={}", expirationMs);
    }

    public String generateToken(UserDetails userDetails) {
        String role = userDetails.getAuthorities().stream()
                .findFirst()
                .map(Object::toString)
                .orElse("ROLE_USER");

        String token = Jwts.builder()
                .subject(userDetails.getUsername())
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(key)
                .compact();

        log.info("[JwtUtil] Generated token for user='{}', role='{}', tokenLength={}",
                userDetails.getUsername(), role, token.length());
        return token;
    }

    public String extractUsername(String token) {
        String username = extractClaims(token).getSubject();
        log.info("[JwtUtil] Extracted username='{}' from token", username);
        return username;
    }

    public String extractRole(String token) {
        Claims claims = extractClaims(token);
        String role = claims.get("role", String.class);
        log.info("[JwtUtil] Extracted role='{}' from token for user='{}'", role, claims.getSubject());
        return role;
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        try {
            String username = extractUsername(token);
            boolean valid = username.equals(userDetails.getUsername()) && !isTokenExpired(token);
            log.info("[JwtUtil] Token validation for user='{}': valid={}, expired={}",
                    username, valid, isTokenExpired(token));
            return valid;
        } catch (ExpiredJwtException e) {
            log.warn("[JwtUtil] Token EXPIRED for user='{}'", e.getClaims().getSubject());
            return false;
        } catch (JwtException e) {
            log.error("[JwtUtil] Token INVALID: {}", e.getMessage());
            return false;
        }
    }

    private Claims extractClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private boolean isTokenExpired(String token) {
        return extractClaims(token).getExpiration().before(new Date());
    }
}
