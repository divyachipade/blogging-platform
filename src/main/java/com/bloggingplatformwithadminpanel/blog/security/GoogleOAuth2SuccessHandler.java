
package com.bloggingplatformwithadminpanel.blog.security;

import java.io.IOException;
import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import java.time.Duration;
import org.springframework.http.ResponseCookie;
import com.bloggingplatformwithadminpanel.blog.config.AppConstants;
import com.bloggingplatformwithadminpanel.blog.entities.Role;
import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.bloggingplatformwithadminpanel.blog.repositories.RoleRepo;
import com.bloggingplatformwithadminpanel.blog.repositories.UserRepo;
import com.bloggingplatformwithadminpanel.blog.security.JwtTokenHelper;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepo userRepo;
    private final RoleRepo roleRepo;
    private final JwtTokenHelper jwtTokenHelper;

    public GoogleOAuth2SuccessHandler(
            UserRepo userRepo,
            RoleRepo roleRepo,
            JwtTokenHelper jwtTokenHelper) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.jwtTokenHelper = jwtTokenHelper;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication)
            throws IOException, ServletException {

        OAuth2User googleUser = (OAuth2User) authentication.getPrincipal();

        String email = googleUser.getAttribute("email");
        String name = googleUser.getAttribute("name");

        if (email == null || email.isBlank()) {
            response.sendError(
                HttpServletResponse.SC_UNAUTHORIZED,
                "Google account email not available");
            return;
        }

        Optional<User> existingUser = userRepo.findByEmail(email);
        User user;

        if (existingUser.isPresent()) {
            user = existingUser.get();
        } else {
            user = new User();
            user.setEmail(email);
            user.setName(
                name != null && !name.isBlank() ? name : email);

            // Google account does not need a local password.
            user.setPassword(null);
            user.setAbout("Google account");

            Role normalRole = roleRepo.findById(AppConstants.NORMAL_USER)
                .orElseThrow(() ->
                    new IllegalStateException("Normal user role not found"));

            user.getRoles().add(normalRole);
            user = userRepo.save(user);
        }

        String token = jwtTokenHelper.generateToken(user);

     // Create HttpOnly JWT Cookie
        ResponseCookie jwtCookie = ResponseCookie.from("JWT_TOKEN", token)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(Duration.ofDays(1))
                .sameSite("Lax")
                .build();

        response.addHeader("Set-Cookie", jwtCookie.toString());

  // Redirect to frontend callback
        String redirectUrl =
                "https://blogging-platform-production-11fe7488.up.railway.app/google-callback.html"
                + "#userId=" + user.getId()
                + "&email=" + java.net.URLEncoder.encode(
                        user.getEmail(),
                        java.nio.charset.StandardCharsets.UTF_8)
                + "&name=" + java.net.URLEncoder.encode(
                        user.getName(),
                        java.nio.charset.StandardCharsets.UTF_8);

        response.sendRedirect(redirectUrl);

}
}
