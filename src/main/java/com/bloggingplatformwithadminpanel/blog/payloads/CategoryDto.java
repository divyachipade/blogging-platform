package com.bloggingplatformwithadminpanel.blog.payloads;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Data
@NoArgsConstructor
@Getter
@Setter
public class CategoryDto {
  
	
	private Long categoryId;
    
    @NotBlank
    @Size(min=4,message ="Min size of category title is 4")
    private String categoryTitle;
    
    @NotBlank
    @Size(min=10,message="Min size of category desc is 10")
    private String categoryDescription;


    }


    
    

