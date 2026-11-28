package com.bloggingplatformwithadminpanel.blog.payloads;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUserDto {

	@NotBlank
	@Size(min = 4, message = "Username must be min of 4 characters !!")
	private String name;

	@Email(message = "Email address is not valid !!")
	@NotBlank(message = "Email must not be empty")
	@Size(max = 50)
	private String email;

	@NotBlank(message = "Password cannot be blank")
	@Size(min = 3, max = 10, message = "Password must be 3-10 characters")
	private String password;

	@Size(max = 200)
	private String about;

}
