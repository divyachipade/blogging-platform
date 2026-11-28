package com.bloggingplatformwithadminpanel.blog.payloads;

import lombok.Data;

@Data
public class JwtAuthResponse {
	
	private String token;
	private Long userId;
	private String email;
	private String name;

}
