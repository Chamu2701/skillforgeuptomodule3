package com.skillforge.skillforge_backend.security;

import com.skillforge.skillforge_backend.security.jwt.AuthEntryPointJwt;
import com.skillforge.skillforge_backend.security.jwt.AuthTokenFilter;
import com.skillforge.skillforge_backend.security.services.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity // Allows @PreAuthorize in your Controllers
public class WebSecurityConfig {
  
  @Autowired
  UserDetailsServiceImpl userDetailsService;

  @Autowired
  private AuthEntryPointJwt unauthorizedHandler;

  @Bean
  public AuthTokenFilter authenticationJwtTokenFilter() {
    return new AuthTokenFilter();
  }

  @Bean
  public DaoAuthenticationProvider authenticationProvider() {
      DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
      authProvider.setUserDetailsService(userDetailsService);
      authProvider.setPasswordEncoder(passwordEncoder());
      return authProvider;
  }

  @Bean
  public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
    return authConfig.getAuthenticationManager();
  }

  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        // 1. Enable CORS and Disable CSRF for JWT compatibility
        .cors(Customizer.withDefaults()) 
        .csrf(csrf -> csrf.disable()) 
        
        // 2. Handle unauthorized attempts
        .exceptionHandling(exception -> exception.authenticationEntryPoint(unauthorizedHandler))
        
        // 3. Stateless sessions (no cookies)
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) 
        
        // 4. Request Authorization - ORDER MATTERS HERE!
        .authorizeHttpRequests(auth -> 
          auth.requestMatchers("/api/auth/**").permitAll()    // Public login/signup
              .requestMatchers("/error").permitAll()
              .requestMatchers("/api/test/**").permitAll()    // Public test routes
              .requestMatchers("/api/courses/all").permitAll() // Students can see the catalog
              
              // THE BIG FIX: Lock everything else under /api/courses/
              // This forces create, delete, and instructor-view to use JWT
              .requestMatchers("/api/courses/**").authenticated() 
              .requestMatchers("/api/quizzes/**").authenticated()
              
              .anyRequest().authenticated() // Global catch-all
        );
    
    http.authenticationProvider(authenticationProvider());

    // 5. Add our JWT Filter before the standard UsernamePassword filter
    http.addFilterBefore(authenticationJwtTokenFilter(), UsernamePasswordAuthenticationFilter.class);
    
    return http.build();
  }
}