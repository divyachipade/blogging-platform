package com.bloggingplatformwithadminpanel.blog.controllers;

import java.time.Duration;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import java.util.Map;
import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.bloggingplatformwithadminpanel.blog.exceptions.ApiException;
import com.bloggingplatformwithadminpanel.blog.payloads.CreateUserDto;
import com.bloggingplatformwithadminpanel.blog.payloads.JwtAuthRequest;
import com.bloggingplatformwithadminpanel.blog.payloads.JwtAuthResponse;
import com.bloggingplatformwithadminpanel.blog.security.JwtTokenHelper;
import com.bloggingplatformwithadminpanel.blog.services.UserService;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

	@Autowired
	private JwtTokenHelper jwtTokenHelper;

	@Autowired
	private UserDetailsService userDetailsService;

	@Autowired
	private AuthenticationManager authenticationManager;

	@Autowired
	private UserService userService;

	@PostMapping("/login")
	public ResponseEntity<JwtAuthResponse> createToken(@RequestBody JwtAuthRequest request) throws Exception {
		this.authenticate(request.getEmail(), request.getPassword());

		UserDetails userDetails = this.userDetailsService.loadUserByUsername(request.getEmail());

		String token = this.jwtTokenHelper.generateToken(userDetails);
		
		ResponseCookie cookie = ResponseCookie.from("JWT_TOKEN", token)
		        .httpOnly(true)
		        .secure(false)
		        .path("/")
		        .maxAge(Duration.ofDays(1))
		        .sameSite("Lax")
		        .build();
		
		User user = this.userService.getUserByEmail(request.getEmail());

		JwtAuthResponse response = new JwtAuthResponse();

		response.setUserId(user.getId());
		response.setName(user.getName());

		response.setEmail(user.getEmail());
		response.setToken(token);
		return ResponseEntity.ok()
		        .header(HttpHeaders.SET_COOKIE, cookie.toString())
		        .body(response);

	}

	private void authenticate(String username, String password) throws Exception {

		UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(username,
				password);

		try {
			this.authenticationManager.authenticate(authenticationToken);

		} catch (BadCredentialsException e) {
			System.out.println("Invalid Details !!");
			throw new ApiException("Invalid username or password !!");

		}

	}

	// register new user api
	@PostMapping("/register")
	public ResponseEntity<JwtAuthResponse> registerUser(@RequestBody CreateUserDto userDto) {

	    System.out.println("========== REGISTER API CALLED ==========");


	    // 1. Create user
	    CreateUserDto registeredUser = this.userService.registerNewUser(userDto);

	    // 2. Load user details
	    UserDetails userDetails = this.userDetailsService.loadUserByUsername(registeredUser.getEmail());

	    // 3. Generate JWT
	    String token = this.jwtTokenHelper.generateToken(userDetails);

	    // 4. Fetch user details
	    User user = this.userService.getUserByEmail(registeredUser.getEmail());

	    // 5. Create HttpOnly JWT cookie
	    ResponseCookie cookie = ResponseCookie.from("JWT_TOKEN", token)
	            .httpOnly(true)
	            .secure(false)
	            .path("/")
	            .maxAge(Duration.ofDays(1))
	            .sameSite("Lax")
	            .build();

	    // 6. Build response
	    JwtAuthResponse response = new JwtAuthResponse();
	    response.setToken(token);
	    response.setUserId(user.getId());
	    response.setEmail(user.getEmail());
	    response.setName(user.getName());

	    return ResponseEntity.status(HttpStatus.CREATED)
	            .header(HttpHeaders.SET_COOKIE, cookie.toString())
	            .body(response);
	}
	@GetMapping("/csrf")
	public ResponseEntity<Map<String, String>> getCsrfToken(CsrfToken csrfToken) {
	    return ResponseEntity.ok(
	        Map.of("token", csrfToken.getToken())
	    );
	}
}
