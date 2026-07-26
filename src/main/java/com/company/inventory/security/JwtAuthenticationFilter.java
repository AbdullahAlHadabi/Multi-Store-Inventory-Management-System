package com.company.inventory.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String requestUri = request.getRequestURI();
        String method = request.getMethod();
        log.info("[JWT Filter] Processing {} {}", method, requestUri);

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("[JWT Filter] No Bearer token found in Authorization header for {} {}. Header value: '{}'",
                    method, requestUri, authHeader);
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);
        log.info("[JWT Filter] Token extracted (length={})", token.length());

        String username;
        try {
            username = jwtUtil.extractUsername(token);
        } catch (Exception e) {
            log.error("[JWT Filter] Failed to extract username from token: {}", e.getMessage());
            filterChain.doFilter(request, response);
            return;
        }

        if (username == null) {
            log.warn("[JWT Filter] Extracted username is NULL from token");
            filterChain.doFilter(request, response);
            return;
        }

        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            log.info("[JWT Filter] Authentication already exists in SecurityContext for user='{}', skipping",
                    SecurityContextHolder.getContext().getAuthentication().getName());
            filterChain.doFilter(request, response);
            return;
        }

        log.info("[JWT Filter] Loading UserDetails for username='{}'", username);
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        boolean tokenValid = jwtUtil.isTokenValid(token, userDetails);
        log.info("[JWT Filter] Token valid for user='{}': {}", username, tokenValid);

        if (tokenValid) {
            String role = jwtUtil.extractRole(token);

            UsernamePasswordAuthenticationToken authToken =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            Collections.singletonList(new SimpleGrantedAuthority(role)));
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);

            log.info("[JWT Filter] SUCCESS - Authentication set for user='{}', role='{}', authorities={}",
                    username, role, authToken.getAuthorities());
        } else {
            log.error("[JWT Filter] FAILED - Token invalid for user='{}'", username);
        }

        filterChain.doFilter(request, response);
    }
}
