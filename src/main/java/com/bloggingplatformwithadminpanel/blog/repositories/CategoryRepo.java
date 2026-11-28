package com.bloggingplatformwithadminpanel.blog.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloggingplatformwithadminpanel.blog.entities.Category;

public interface CategoryRepo extends JpaRepository<Category,Long> {

}
