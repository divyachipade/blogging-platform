package com.bloggingplatformwithadminpanel.blog.services.impl;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;
import com.bloggingplatformwithadminpanel.blog.entities.PostLike;
import com.bloggingplatformwithadminpanel.blog.repositories.PostLikeRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.bloggingplatformwithadminpanel.blog.entities.Category;
import com.bloggingplatformwithadminpanel.blog.entities.Post;
import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.bloggingplatformwithadminpanel.blog.exceptions.ResourceNotFoundException;
import com.bloggingplatformwithadminpanel.blog.payloads.CategoryDto;
import com.bloggingplatformwithadminpanel.blog.payloads.PostDto;
import com.bloggingplatformwithadminpanel.blog.payloads.PostResponse;
import com.bloggingplatformwithadminpanel.blog.payloads.UserDto;
import com.bloggingplatformwithadminpanel.blog.repositories.CategoryRepo;
import com.bloggingplatformwithadminpanel.blog.repositories.PostRepo;
import com.bloggingplatformwithadminpanel.blog.repositories.UserRepo;
import com.bloggingplatformwithadminpanel.blog.services.PostService;
import com.bloggingplatformwithadminpanel.blog.NotificationService;


@Service
public class PostServiceImpl implements PostService {

	@Autowired
	private PostRepo postRepo;
	
	@Autowired
	private NotificationService notificationService;

	@Autowired
	private ModelMapper modelMapper;
	
	@Autowired
	private PostLikeRepository postLikeRepo;

	@Autowired
	private UserRepo userRepo;

	@Autowired
	private CategoryRepo categoryRepo;

	
	@Override
	public PostDto createPost(PostDto postDto, Long userId, Long categoryId) {

		User user = this.userRepo.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", "User id", userId));

		Category category = this.categoryRepo.findById(categoryId)
				.orElseThrow(() -> new ResourceNotFoundException("Category", "Category id", categoryId));

		Post post = this.modelMapper.map(postDto, Post.class);
		
		post.setLanguage(
			    postDto.getLanguage() == null || postDto.getLanguage().isBlank()
			        ? "mr"
			        : postDto.getLanguage()
			);
		
		post.setImageName("default.png");
		post.setAddedDate(new Date());
		post.setUser(user);
		post.setCategory(category);
		System.out.println("Post: " + post);

		Post newPost = this.postRepo.save(post);
		System.out.println("saved Post: " + newPost);

		return this.modelMapper.map(newPost, PostDto.class);
	}


@Override
public PostDto updatePost(PostDto postDto, Long postId) {

    Post post = this.postRepo.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Post", "post id", postId));

    post.setTitle(postDto.getTitle());
    post.setContent(postDto.getContent());

    // Update language
    if (postDto.getLanguage() != null) {
        post.setLanguage(postDto.getLanguage());
    }

    // Update category
    if (postDto.getCategory() != null &&
            postDto.getCategory().getCategoryId() != null) {

        Category category = this.categoryRepo.findById(
                postDto.getCategory().getCategoryId()
        ).orElseThrow(() -> new ResourceNotFoundException(
                "Category", "category id",
                postDto.getCategory().getCategoryId()));

        post.setCategory(category);
    }

    // Keep old image if no new image is provided
    if (postDto.getImageName() != null &&
            !postDto.getImageName().isBlank()) {
        post.setImageName(postDto.getImageName());
    }

    Post updatedPost = this.postRepo.save(post);

    return this.modelMapper.map(updatedPost, PostDto.class);
}


	@Override
	@Transactional
	public void deletePost(Long postId) {

	    Post post = this.postRepo.findById(postId)
	            .orElseThrow(() ->
	                new ResourceNotFoundException(
	                    "Post", "post id", postId));

	    this.postLikeRepo.deleteByPost_PostId(postId);
	    this.postRepo.delete(post);
	}


	@Override
	public PostResponse getAllPost(Long pageNumber, Long pageSize, String sortBy, String sortDir) {

	    Sort sort = (sortDir.equalsIgnoreCase("asc")) 
	            ? Sort.by(sortBy).ascending() 
	            : Sort.by(sortBy).descending();

	    Pageable p = PageRequest.of(pageNumber.intValue(), pageSize.intValue(), sort);

	    Page<Post> pagePost = this.postRepo.findAll(p);
	    List<Post> allPosts = pagePost.getContent();

	    System.out.println("hi");

	    // ✅ MANUAL MAPPING (IMPORTANT FIX)
	    List<PostDto> postDtos = allPosts.stream().map(post -> {

	        PostDto dto = new PostDto();

	        dto.setPostId(post.getPostId());
	        dto.setTitle(post.getTitle());
	        dto.setContent(post.getContent());
	        dto.setLanguage(post.getLanguage());
	        dto.setImageName(post.getImageName());
	        dto.setAddedDate(post.getAddedDate());

	        // 🔥 Category mapping
	        CategoryDto catDto = new CategoryDto();
	        catDto.setCategoryId(post.getCategory().getCategoryId());
	        catDto.setCategoryTitle(post.getCategory().getCategoryTitle());
	        catDto.setCategoryDescription(post.getCategory().getCategoryDescription());

	        dto.setCategory(catDto);

	        // 🔥 User mapping
	        UserDto userDto = new UserDto();
	        userDto.setId(post.getUser().getId());
	        userDto.setName(post.getUser().getName());
	        userDto.setEmail(post.getUser().getEmail());

	        dto.setUser(userDto);

	        return dto;

	    }).collect(Collectors.toList());

	    PostResponse postResponse = new PostResponse();
	    postResponse.setContent(postDtos);
	    postResponse.setPageNumber(pagePost.getNumber());
	    postResponse.setPageSize(pagePost.getSize());
	    postResponse.setTotalElements(pagePost.getTotalElements());
	    postResponse.setTotalPages(pagePost.getTotalPages());
	    postResponse.setLastPage(pagePost.isLast());

	    return postResponse;
	}

	@Override
	public PostDto getPostById(Long postId) {

		Post post = this.postRepo.findById(postId)
				.orElseThrow(() -> new ResourceNotFoundException("Post", "post Id", postId));
		return mapToDto(post);
	}

	@Override
	public List<PostDto> getPostsByCategory(Long categoryId) {

		Category cat = this.categoryRepo.findById(categoryId)
				.orElseThrow(() -> new ResourceNotFoundException("Category", "category id", categoryId));
		List<Post> posts = this.postRepo.findByCategory(cat);

		List<PostDto> postDtos = posts.stream()
			    .map(this::mapToDto)
			    .collect(Collectors.toList());
		return postDtos;
	}

	@Override
	public List<PostDto> getPostByUser(Long userId) {

		User user = this.userRepo.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));
		List<Post> posts = this.postRepo.findByUser(user);
		List<PostDto> postDtos = posts.stream()
			    .map(this::mapToDto)
			    .collect(Collectors.toList());
		return postDtos;
	}

	@Override
	public List<PostDto> searchPosts(String keyword) {
		List<Post> posts = this.postRepo.searchByTitle("%"+keyword+"%");
		List<PostDto> postDtos = posts.stream()
			    .map(this::mapToDto)
			    .collect(Collectors.toList());
		return postDtos;

	}
	private PostDto mapToDto(Post post) {

	    PostDto dto = new PostDto();

	    dto.setPostId(post.getPostId());
	    dto.setTitle(post.getTitle());
	    dto.setContent(post.getContent());
	    
	    
	    dto.setImageName(post.getImageName());
	    dto.setAddedDate(post.getAddedDate());

	    // Category
	    CategoryDto catDto = new CategoryDto();
	    catDto.setCategoryId(post.getCategory().getCategoryId());
	    catDto.setCategoryTitle(post.getCategory().getCategoryTitle());
	    catDto.setCategoryDescription(post.getCategory().getCategoryDescription());

	    dto.setCategory(catDto);

	    // User
	    UserDto userDto = new UserDto();
	    userDto.setId(post.getUser().getId());
	    userDto.setName(post.getUser().getName());
	    userDto.setEmail(post.getUser().getEmail());

	    dto.setUser(userDto);

	    return dto;
	}
	
	@Override
	public boolean toggleLike(Long postId, Long userId) {

	    Post post = this.postRepo.findById(postId)
	            .orElseThrow(() ->
	                new ResourceNotFoundException("Post", "postId", postId));

	    User user = this.userRepo.findById(userId)
	            .orElseThrow(() ->
	                new ResourceNotFoundException("User", "userId", userId));

	    var existingLike = this.postLikeRepo
	            .findByPost_PostIdAndUser_Id(postId, userId);

	    if (existingLike.isPresent()) {
	        this.postLikeRepo.delete(existingLike.get());
	        return false; // Unlike झाले
	    }

	    PostLike postLike = new PostLike();
	    postLike.setPost(post);
	    postLike.setUser(user);

	    this.postLikeRepo.save(postLike);

	 // स्वतःच्या post ला like केल्यावर notification पाठवू नये
	 if (!post.getUser().getId().equals(userId)) {
	     String message = user.getName() + " liked your post: " + post.getTitle();

	     notificationService.sendNotification(
	             post.getUser().getId(),
	             message
	     );
	 }

	 return true;
	}

	@Override
	public long getLikeCount(Long postId) {

	    if (!this.postRepo.existsById(postId)) {
	        throw new ResourceNotFoundException("Post", "postId", postId);
	    }

	    return this.postLikeRepo.countByPost_PostId(postId);
	}

}
