
package com.bloggingplatformwithadminpanel.blog.services.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bloggingplatformwithadminpanel.blog.entities.Comment;
import com.bloggingplatformwithadminpanel.blog.entities.Post;
import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.bloggingplatformwithadminpanel.blog.exceptions.ResourceNotFoundException;
import com.bloggingplatformwithadminpanel.blog.payloads.CommentDto;
import com.bloggingplatformwithadminpanel.blog.repositories.CommentRepo;
import com.bloggingplatformwithadminpanel.blog.repositories.PostRepo;
import com.bloggingplatformwithadminpanel.blog.repositories.UserRepo;
import com.bloggingplatformwithadminpanel.blog.services.CommentService;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class CommentServiceImpl implements CommentService {

    @Autowired
    private PostRepo postRepo;

    @Autowired
    private CommentRepo commentRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public CommentDto createComment(CommentDto commentDto, Long postId) {

        Post post = postRepo.findById(postId)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Post", "postId", postId));

        Comment comment = modelMapper.map(commentDto, Comment.class);
        comment.setPost(post);

        // Temporary: userId must be supplied in CommentDto.
        // This works only if CommentDto currently has a userId field.
        // We will connect this to the logged-in user securely next.
        if (commentDto.getUserId() != null) {
            User user = userRepo.findById(commentDto.getUserId())
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                            "User", "userId", commentDto.getUserId()));
            comment.setUser(user);
        }

        Comment savedComment = commentRepo.save(comment);
        return convertToDto(savedComment);
    }

    @Override
    public void deleteComment(Long commentId) {

        Comment comment = commentRepo.findById(commentId)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Comment", "commentId", commentId));

        commentRepo.delete(comment);
    }

    @Override
    public List<CommentDto> getCommentsByPostId(Long postId) {

        Post post = postRepo.findById(postId)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Post", "postId", postId));
        List<Comment> comments = commentRepo.findByPostWithUser(post);

        return comments.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }


    private CommentDto convertToDto(Comment comment) {
        CommentDto dto = new CommentDto();

        dto.setId(comment.getCommentId());
        dto.setContent(comment.getContent());

        if (comment.getUser() != null) {
            dto.setUserName(comment.getUser().getName());
        } else {
            dto.setUserName("User");
        }

        return dto;
    }

}
