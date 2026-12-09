package com.bloggingplatformwithadminpanel.blog.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.bloggingplatformwithadminpanel.blog.security.CustomUserDetailService;
import com.bloggingplatformwithadminpanel.blog.security.GoogleOAuth2SuccessHandler;
import com.bloggingplatformwithadminpanel.blog.security.JwtAuthenticationEntryPoint;
import com.bloggingplatformwithadminpanel.blog.security.JwtAuthenticationFilter;

import jakarta.servlet.DispatcherType;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

	public static final String[] PUBLIC_URLS = {
	        "/api/v1/auth/**",
	        "/api/posts/**",
	        "/api/post/image/**",
	        "/api/categories/**",
	        "/v3/api-docs/**",
	        "/swagger-ui/**",
	        "/swagger-ui.html",
	        "/oauth2/**",
	        "/login/oauth2/**"
	};
    @Autowired
    private JwtAuthenticationEntryPoint entryPoint;

    @Autowired
    private JwtAuthenticationFilter jwtFilter;

    @Autowired
    private CustomUserDetailService userDetailService;
    
    @Autowired
    private GoogleOAuth2SuccessHandler googleOAuth2SuccessHandler;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf
        	    .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
        	    .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
        	)
        .authorizeHttpRequests(auth -> auth

        	    // Allow Spring Boot error dispatch
        	    .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
        	    .requestMatchers("/error").permitAll()

        	    // Allow CORS preflight requests
        	    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

        	    // Public frontend pages
        	    .requestMatchers(
        	        "/",
        	        "/index.html",
        	        "/login.html",
        	        "/register.html",
        	        "/about.html",
        	        "/allBlogs.html",
        	        "/create.html",
        	        "/profile.html",
        	        "/view.html",
        	        "/google-callback.html",
        	        "/css/**",
        	        "/js/**",
        	        "/images/**",
        	        "/assets/**",
        	        "/favicon.ico"
        	    ).permitAll()

        	    .requestMatchers("/ws", "/ws/**").permitAll()

        	    // Public API endpoints
        	    .requestMatchers(PUBLIC_URLS).permitAll()

        	    // Protected user APIs
        	    .requestMatchers("/api/users/**")
        	    .hasAnyRole("ADMIN", "USER", "NORMAL")

        	    // All other requests require authentication
        	    .anyRequest().authenticated()
        	)

.exceptionHandling(ex -> ex
    .authenticationEntryPoint(entryPoint)
)
.oauth2Login(oauth -> oauth
	    .successHandler(googleOAuth2SuccessHandler)
	)
.sessionManagement(session ->
    session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
);


        http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(List.of(
        	    "http://127.0.0.1:5500",
        	    "https://blogging-platform-production-11fe7488.up.railway.app"
        	));
        config.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter> jwtFilterRegistration(
            JwtAuthenticationFilter filter) {

        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>(filter);

        registration.setEnabled(false);

        return registration;
    }
}
