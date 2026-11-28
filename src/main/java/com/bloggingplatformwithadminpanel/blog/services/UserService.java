package com.bloggingplatformwithadminpanel.blog.services;

import java.util.List;

import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.bloggingplatformwithadminpanel.blog.payloads.CreateUserDto;
import com.bloggingplatformwithadminpanel.blog.payloads.UserDto;

public interface UserService {

	CreateUserDto registerNewUser(CreateUserDto userDto);

	UserDto createUser(UserDto userDto);

	UserDto updateUser(UserDto userDto, Long userId);

	UserDto getUserById(Long userId);

	List<UserDto> getAllUsers();

	void deleteUser(Long userId);

	User getUserByEmail(String username);
	

}
