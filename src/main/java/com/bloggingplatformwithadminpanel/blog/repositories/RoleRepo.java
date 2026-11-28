package com.bloggingplatformwithadminpanel.blog.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloggingplatformwithadminpanel.blog.entities.Role;

public interface RoleRepo extends JpaRepository<Role, Long> {
	
}
