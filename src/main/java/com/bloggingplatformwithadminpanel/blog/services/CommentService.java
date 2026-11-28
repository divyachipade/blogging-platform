
package com.bloggingplatformwithadminpanel.blog.services;

import java.util.List;

import com.bloggingplatformwithadminpanel.blog.payloads.CommentDto;

public interface CommentService {

    CommentDto createComment(CommentDto commentDto, Long postId);

    void deleteComment(Long commentId);

    List<CommentDto> getCommentsByPostId(Long postId);
}
