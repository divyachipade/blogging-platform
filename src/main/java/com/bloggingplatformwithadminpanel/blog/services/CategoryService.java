package com.bloggingplatformwithadminpanel.blog.services;

import java.util.List;

import com.bloggingplatformwithadminpanel.blog.payloads.CategoryDto;

public interface CategoryService {
	
	//create
	public CategoryDto createCategory(CategoryDto categoryDto);
	
	//update
	public CategoryDto updateCategory(CategoryDto categoryDto,Long categoryId);
	
	//delete
	public void deleteCategory(Long categoryId);
	
	//get
	CategoryDto getCategory(Long categoryId);
	
	//get All
	List<CategoryDto>getCategories();

}
