package com.bloggingplatformwithadminpanel.blog.services;

import java.util.List;
import com.bloggingplatformwithadminpanel.blog.payloads.PostDto;
import com.bloggingplatformwithadminpanel.blog.payloads.PostResponse;

public interface PostService {
	

	
	//create
	PostDto createPost(PostDto postDto,Long userId,Long cataegoryId);
	
	//update
	PostDto updatePost(PostDto postDto,Long postId);
	
	//delete
	void deletePost(Long postId);
	
	//get all posts
	PostResponse getAllPost(Long pageNumber , Long pageSize,String sortBy,String sortDir);
	
	//get single post
	PostDto getPostById(Long postId);
	
	//get all post by category
	List<PostDto>getPostsByCategory(Long categoryId);
	
	//get all posts by user
	List<PostDto>getPostByUser(Long userId);
	
	//search post
	List<PostDto>searchPosts(String keyword);
	
	// Like or Unlike a post
	boolean toggleLike(Long postId, Long userId);

	// Get total likes for a post
	long getLikeCount(Long postId);

}
