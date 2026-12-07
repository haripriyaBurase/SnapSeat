
package com.example.snapseat.config;

import com.example.snapseat.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthFilter jf;

    public SecurityConfig(JwtAuthFilter jf) {
        this.jf = jf;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(org.springframework.security.config.Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/ws/**").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()

                        // Anyone can browse events
                        .requestMatchers(HttpMethod.GET, "/api/events", "/api/events/**").permitAll()

                        // Only admins can access admin APIs
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // All remaining APIs require login
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jf, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
