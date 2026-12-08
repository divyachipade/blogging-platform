package com.bloggingplatformwithadminpanel.blog.security;

import java.io.IOException;

import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

	@Override
	public void commence(
	        HttpServletRequest request,
	        HttpServletResponse response,
	        AuthenticationException authException)
	        throws IOException {

	    System.out.println("===== SECURITY 401 DEBUG =====");
	    System.out.println("Request Method: " + request.getMethod());
	    System.out.println("Request URI: " + request.getRequestURI());
	    System.out.println("Reason: " + authException.getMessage());

	    response.sendError(
	        HttpServletResponse.SC_UNAUTHORIZED,
	        "Unauthorized: Please login first"
	    );
	}
}

