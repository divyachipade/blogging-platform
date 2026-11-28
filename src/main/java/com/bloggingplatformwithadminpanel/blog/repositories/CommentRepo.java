package com.bloggingplatformwithadminpanel.blog.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.bloggingplatformwithadminpanel.blog.entities.Comment;
import com.bloggingplatformwithadminpanel.blog.entities.Post;

public interface CommentRepo extends JpaRepository<Comment, Long> {

    @Query("SELECT c FROM Comment c LEFT JOIN FETCH c.user WHERE c.post = :post")
    List<Comment> findByPostWithUser(@Param("post") Post post);
}