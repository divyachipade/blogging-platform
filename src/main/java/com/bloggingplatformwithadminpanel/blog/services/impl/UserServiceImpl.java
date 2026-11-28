package com.bloggingplatformwithadminpanel.blog.services.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bloggingplatformwithadminpanel.blog.config.AppConstants;
import com.bloggingplatformwithadminpanel.blog.entities.Role;
import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.bloggingplatformwithadminpanel.blog.exceptions.ApiException;
import com.bloggingplatformwithadminpanel.blog.exceptions.ResourceNotFoundException;
import com.bloggingplatformwithadminpanel.blog.payloads.CreateUserDto;
import com.bloggingplatformwithadminpanel.blog.payloads.UserDto;
import com.bloggingplatformwithadminpanel.blog.repositories.RoleRepo;
import com.bloggingplatformwithadminpanel.blog.repositories.UserRepo;
import com.bloggingplatformwithadminpanel.blog.services.UserService;

@Service
public class UserServiceImpl implements UserService {

	@Autowired
	private UserRepo userRepo;

	@Autowired
	private ModelMapper modelMapper;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private RoleRepo roleRepo;

	@Override
	public UserDto createUser(UserDto userDto) {
		User user = this.dtoToUser(userDto);
		User savedUser = this.userRepo.save(user);
		return this.userToDto(savedUser);
	}


@Override
public UserDto updateUser(UserDto userDto, Long userId) {

    User user = this.userRepo.findById(userId)
            .orElseThrow(() ->
                new ResourceNotFoundException("User", "Id", userId));

    user.setName(userDto.getName());
    user.setEmail(userDto.getEmail());
    user.setAbout(userDto.getAbout());

    // Password दिला असेल तरच change करायचा
    if (userDto.getPassword() != null
            && !userDto.getPassword().isBlank()) {

        user.setPassword(
            this.passwordEncoder.encode(userDto.getPassword())
        );
    }

    User updatedUser = this.userRepo.save(user);

    return this.userToDto(updatedUser);
}


	@Override
	public UserDto getUserById(Long userId) {
		User user = this.userRepo.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", "User Id", userId));
		return this.userToDto(user);
	}

	@Override
	public List<UserDto> getAllUsers() {
		List<User> users = this.userRepo.findAll();
		List<UserDto> userDtos = users.stream().map(user -> this.userToDto(user)).collect(Collectors.toList());
		return userDtos;
	}

	@Override
	public void deleteUser(Long userId) {
		User user = this.userRepo.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", "User Id", userId));
		this.userRepo.delete(user);
	}

	public User dtoToUser(UserDto userDto) {
		User user = this.modelMapper.map(userDto, User.class);
		// user.setName(userDto.getName());
		// user.setEmail(userDto.getEmail());
		// user.setAbout(userDto.getAbout());
		// user.setPassword(userDto.getPassword());
		return user;
	}

	public UserDto userToDto(User user) {
		UserDto userDto = this.modelMapper.map(user, UserDto.class);

		return userDto;
	}
	@Override
	public CreateUserDto registerNewUser(CreateUserDto userDto) {

	    if(this.userRepo.findByEmail(userDto.getEmail()).isPresent()) {
	        throw new ApiException("Email already exists !!");
	    }

	    User user = this.modelMapper.map(userDto, User.class);

	    user.setPassword(this.passwordEncoder.encode(user.getPassword()));

	    Role role = this.roleRepo.findById(AppConstants.NORMAL_USER)
	            .orElseThrow(() -> new RuntimeException("ROLE_USER not found"));

	    user.getRoles().add(role);

	    User newUser = this.userRepo.save(user);

	    return this.modelMapper.map(newUser, CreateUserDto.class);
	}

	@Override
	public User getUserByEmail(String username) {
		User user = this.userRepo.findByEmail(username)
				.orElseThrow(() -> new ResourceNotFoundException("User", "User Email", username));
		return user;
	}
}