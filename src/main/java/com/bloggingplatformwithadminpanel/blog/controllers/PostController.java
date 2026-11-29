package com.bloggingplatformwithadminpanel.blog.controllers;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.List;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.bloggingplatformwithadminpanel.blog.config.AppConstants;
import com.bloggingplatformwithadminpanel.blog.payloads.ApiResponse;
import com.bloggingplatformwithadminpanel.blog.payloads.PostDto;
import com.bloggingplatformwithadminpanel.blog.payloads.PostResponse;
import com.bloggingplatformwithadminpanel.blog.services.FileService;
import com.bloggingplatformwithadminpanel.blog.services.PostService;
import java.nio.file.Paths;          // ✅ for Paths.get(...)
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api")
public class PostController {

	@Autowired
	private PostService postService;
	
	@Autowired
	private FileService fileService;

	@Value("${project.image:/app/images}")
	private String path;
	
	// create post
	@PostMapping("/users/{userId}/category/{categoryId}/posts")
	public ResponseEntity<PostDto> createPost(@Valid @RequestBody PostDto postDto, @PathVariable Long userId,
			@PathVariable Long categoryId) {
		System.out.println("hi");
		PostDto createPost = this.postService.createPost(postDto, userId, categoryId);
		return new ResponseEntity<PostDto>(createPost, HttpStatus.CREATED);
	}

	// get posts by user
	@GetMapping("/users/{userId}/posts")
	public ResponseEntity<List<PostDto>> getPostsByUser(@PathVariable Long userId) {
		List<PostDto> posts = this.postService.getPostByUser(userId);
		return new ResponseEntity<List<PostDto>>(posts, HttpStatus.OK);
	}

	// alias: profile.js calls /api/user/{userId}/posts (singular)
	@GetMapping("/user/{userId}/posts")
	public ResponseEntity<List<PostDto>> getPostsByUserAlias(@PathVariable Long userId) {
		List<PostDto> posts = this.postService.getPostByUser(userId);
		return new ResponseEntity<List<PostDto>>(posts, HttpStatus.OK);
	}

	// get posts by category
	@GetMapping("/category/{categoryId}/posts")
	public ResponseEntity<List<PostDto>> getPostsByCategory(@PathVariable Long categoryId) {
		List<PostDto> posts = this.postService.getPostsByCategory(categoryId);
		return new ResponseEntity<List<PostDto>>(posts, HttpStatus.OK);
	}

	// get all posts
	@GetMapping("/posts")
	public ResponseEntity<PostResponse> getAllPosts(
			@RequestParam(value = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER, required = false) Long pageNumber,
			@RequestParam(value = "pageSize", defaultValue = AppConstants.PAGE_SIZE, required = false) Long pageSize,
			@RequestParam(value = "sortBy", defaultValue = AppConstants.SORT_BY, required = false) String sortBy,
	        @RequestParam(value= "sortDir",defaultValue =AppConstants.SORT_DIR,required=false)String sortDir)
	{
		PostResponse postResponse = this.postService.getAllPost(pageNumber, pageSize, sortBy,sortDir);
		return new ResponseEntity<PostResponse>(postResponse, HttpStatus.OK);
	}

	// get post details by id
	@GetMapping("/posts/{postId}")
	public ResponseEntity<PostDto> getPostById(@PathVariable Long postId) {
		PostDto postDto = this.postService.getPostById(postId);
		return new ResponseEntity<PostDto>(postDto, HttpStatus.OK);
	}

	// delete post
	@DeleteMapping("/posts/{postId}")
	public ResponseEntity<ApiResponse> deletePost(@PathVariable Long postId) {
	    this.postService.deletePost(postId);
	    return ResponseEntity.ok(new ApiResponse("Post is successfully deleted !!", true));
	}


	// update post
	@PutMapping("/posts/{postId}")
	public ResponseEntity<PostDto> updatePost(@Valid @RequestBody PostDto postDto, @PathVariable Long postId)
	{
		PostDto updatedPost = this.postService.updatePost(postDto, postId);
		return new ResponseEntity<PostDto>(updatedPost, HttpStatus.OK);
	}
	
	//search 
	@GetMapping("/posts/search/{keyword}")
	public ResponseEntity<List<PostDto>> searchPostByTitle(@PathVariable String keyword) {

	    List<PostDto> result = this.postService.searchPosts(keyword);

	    return ResponseEntity.ok(result);
	}

	
	//post image upload
	@PostMapping("/post/image/upload/{postId}")
	public ResponseEntity<PostDto> uploadPostImage(@RequestParam("image") MultipartFile image,@PathVariable Long postId) throws IOException{
		
		PostDto postDto = this.postService.getPostById(postId);
		
		String fileName = this.fileService.uploadImage(path, image);
		postDto.setImageName(fileName);
		PostDto updatePost = this.postService.updatePost(postDto, postId);
		return new ResponseEntity<PostDto>(updatePost,HttpStatus.OK);
	}	
	
	//method to serve files
	@GetMapping("/post/image/{imageName}")
	public void downloadImage(@PathVariable String imageName, HttpServletResponse response) throws IOException {

	    InputStream resource;
	    String actualFileName = imageName;

	    try {
	        resource = this.fileService.getResource(path, imageName);
	    } catch (FileNotFoundException e) {
	        actualFileName = "default.png";
	        resource = new FileInputStream(Paths.get(path, actualFileName).toFile());
	    }

	    String contentType = Files.probeContentType(Paths.get(path, actualFileName));

	    if (contentType == null) {
	        contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
	    }

	    response.setContentType(contentType);

	    StreamUtils.copy(resource, response.getOutputStream());
	}
	
	// Like or Unlike a post
	@PostMapping("/posts/{postId}/like")
	public ResponseEntity<ApiResponse> toggleLike(
	        @PathVariable Long postId,
	        @RequestParam Long userId) {

	    boolean liked = this.postService.toggleLike(postId, userId);

	    String message = liked
	            ? "Post liked successfully"
	            : "Post unliked successfully";

	    return ResponseEntity.ok(new ApiResponse(message, true));
	}

	// Get like count
	@GetMapping("/posts/{postId}/likes")
	public ResponseEntity<Long> getLikeCount(
	        @PathVariable Long postId) {

	    return ResponseEntity.ok(
	            this.postService.getLikeCount(postId));
	}
	
}