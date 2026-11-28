package com.bloggingplatformwithadminpanel.blog.payloads;


import java.util.HashSet;
import java.util.Set;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserDto {

    private Long id;

    @NotBlank
    @Size(min = 4, message = "Username must be min of 4 characters")
    private String name;

    @Email(message = "Email address is not valid")
    @NotBlank(message = "Email must not be empty")
    @Size(max = 50)
    private String email;


    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Size(min = 6, max = 100,
          message = "Password must be 6-100 characters")
    private String password;


    @Size(max = 200)
    private String about;

    private Set<RoleDto> roles = new HashSet<>();
    
    private LocalDateTime createdAt;
}


  

