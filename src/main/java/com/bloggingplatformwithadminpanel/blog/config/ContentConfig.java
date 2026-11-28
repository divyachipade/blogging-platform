package com.bloggingplatformwithadminpanel.blog.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.config.annotation.ContentNegotiationConfigurer;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration // Marks this as Spring configuration class
public class ContentConfig implements WebMvcConfigurer {

    @Override
    public void configureContentNegotiation(ContentNegotiationConfigurer configurer) {

        configurer
            // Enable content negotiation using request parameter
            .favorParameter(true)

            // Parameter name: ?mediaType=json or ?mediaType=xml
            .parameterName("mediaType")

            // Default response type if no parameter is provided
            .defaultContentType(MediaType.APPLICATION_JSON)

            // Map "json" to application/json
            .mediaType("json", MediaType.APPLICATION_JSON)

            // Map "xml" to application/xml
            .mediaType("xml", MediaType.APPLICATION_XML);
    }
}
