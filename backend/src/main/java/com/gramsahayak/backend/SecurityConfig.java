
package com.gramsahayak.backend;

import com.gramsahayak.backend.repository.CitizenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Value("${gramsahayak.admin.username}")
    private String adminUsername;

    @Value("${gramsahayak.admin.password}")
    private String adminPassword;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(
            CitizenRepository citizenRepository,
            PasswordEncoder passwordEncoder) {

        UserDetails admin = User.withUsername(adminUsername)
                .password(passwordEncoder.encode(adminPassword))
                .roles("ADMIN")
                .build();

        UserDetailsService adminService =
                new InMemoryUserDetailsManager(admin);

        return mobileNumber -> {
            if (mobileNumber.equals(adminUsername)) {
                return adminService.loadUserByUsername(mobileNumber);
            }

            return citizenRepository.findByMobileNumber(mobileNumber)
                    .map(citizen -> User.withUsername(
                                    citizen.getMobileNumber())
                            .password(citizen.getPassword())
                            .roles("CITIZEN")
                            .build())
                    .orElseThrow(() ->
                            new UsernameNotFoundException(
                                    "Account not found"));
        };
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())

            .exceptionHandling(exceptionHandling ->
                exceptionHandling
                    .authenticationEntryPoint(
                        (request, response, authException) -> {
                            if (request.getRequestURI()
                                    .startsWith("/api/")) {
                                response.sendError(
                                    HttpStatus.UNAUTHORIZED.value(),
                                    "Please log in to access this API.");
                            } else {
                                response.sendError(
                                    HttpStatus.UNAUTHORIZED.value());
                            }
                        })
                    .accessDeniedHandler(
                        (request, response, exception) ->
                            response.sendError(
                                HttpStatus.FORBIDDEN.value(),
                                "You do not have permission to access this resource."))
            )

            .formLogin(form -> form
                .loginProcessingUrl("/api/auth/login")
                .usernameParameter("username")
                .passwordParameter("password")
                .successHandler((request, response, authentication) ->
                    response.setStatus(HttpStatus.OK.value()))
                .failureHandler((request, response, exception) ->
                    response.sendError(
                        HttpStatus.UNAUTHORIZED.value(),
                        "Invalid mobile number or password"))
            )

            .httpBasic(basic -> basic.disable())


            
.logout(logout -> logout
    .logoutUrl("/logout")
    .logoutSuccessHandler((request, response, authentication) -> {
        response.setStatus(HttpStatus.NO_CONTENT.value());
    })
    .permitAll()
)

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                    HttpMethod.OPTIONS, "/**"
                ).permitAll()

                .requestMatchers(
                    "/",
                    "/error",
                    "/api/hello",
                    "/api/auth/login",
                    "/api/citizens/register"
                ).permitAll()

                // Only admins can view all complaints.
                .requestMatchers(
                    HttpMethod.GET, "/api/complaints"
                ).hasRole("ADMIN")

                // Only admins can view all document requests.
                .requestMatchers(
                    HttpMethod.GET, "/api/document-requests"
                ).hasRole("ADMIN")

                // Admin-only update and upload operations.
                .requestMatchers(
                    "/api/complaints/*/status",
                    "/api/document-requests/*/status",
                    "/api/document-requests/*/delivery-type"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/document-requests/*/document"
                ).hasRole("ADMIN")

                // Citizens and admins can retrieve document PDFs.
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/document-requests/*/document"
                ).hasAnyRole("ADMIN", "CITIZEN")

                // Citizens can submit new requests.
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/complaints",
                    "/api/document-requests"
                ).hasRole("CITIZEN")

                // Authenticated users can retrieve a request by ID.
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/*",
                    "/api/document-requests/*"
                ).hasAnyRole("ADMIN", "CITIZEN")

                
                .requestMatchers(
                    HttpMethod.GET, "/api/citizens/me"
                ).hasRole("CITIZEN")

                // Everything else requires authentication.
                .anyRequest().authenticated()
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175"
        ));

        configuration.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "DELETE",
            "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**", configuration);

        return source;
    }
}
