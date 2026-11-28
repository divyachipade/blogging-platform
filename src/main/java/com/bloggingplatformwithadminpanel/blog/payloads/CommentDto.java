
package com.bloggingplatformwithadminpanel.blog.payloads;

import lombok.Data;

@Data
public class CommentDto {

	private Long id;
	private String content;
	private Long userId;
	private String userName;
}
