package com.bloggingplatformwithadminpanel.blog.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.bloggingplatformwithadminpanel.blog.entities.Category;
import com.bloggingplatformwithadminpanel.blog.entities.Post;
import com.bloggingplatformwithadminpanel.blog.entities.User;


public interface PostRepo extends JpaRepository<Post,Long> {
	
	List<Post>findByUser(User user);
	
	List<Post>findByCategory(Category category);
	
	@Query("SELECT p FROM Post p WHERE p.title LIKE %:keyword%")
	List<Post> searchByTitle(@Param("keyword") String keyword);

}