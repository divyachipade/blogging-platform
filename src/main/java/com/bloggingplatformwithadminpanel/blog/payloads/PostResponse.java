package com.bloggingplatformwithadminpanel.blog.payloads;

import java.util.List;

import jakarta.transaction.Transactional;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@Transactional
public class PostResponse {

    private List<PostDto> content;
    private long pageNumber;
    private long pageSize;
    private long totalElements;
    private long totalPages;
    private boolean lastPage;
    
    
}




