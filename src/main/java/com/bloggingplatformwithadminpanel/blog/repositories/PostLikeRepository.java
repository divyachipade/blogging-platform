
package com.bloggingplatformwithadminpanel.blog.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloggingplatformwithadminpanel.blog.entities.PostLike;

public interface PostLikeRepository
        extends JpaRepository<PostLike, Long> {

    Optional<PostLike> findByPost_PostIdAndUser_Id(
            Long postId,
            Long userId
    );

    long countByPost_PostId(Long postId);

    void deleteByPost_PostId(Long postId);
}
