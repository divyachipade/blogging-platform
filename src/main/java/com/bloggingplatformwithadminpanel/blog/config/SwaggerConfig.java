package com.bloggingplatformwithadminpanel.blog.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.tags.Tag;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI openAPI() {

        // 🔐 JWT Bearer Authorization
        SecurityScheme bearerScheme = new SecurityScheme()
                .name("Authorization")
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT");

        // 🗝️ API Key in Header
        SecurityScheme apiKeyHeaderScheme = new SecurityScheme()
                .name("X-API-KEY")
                .type(SecurityScheme.Type.APIKEY)
                .in(SecurityScheme.In.HEADER)
                .description("API Key header for authentication");

        // 🗝️ API Key in Query Param
        SecurityScheme apiKeyQueryScheme = new SecurityScheme()
                .name("api_key")
                .type(SecurityScheme.Type.APIKEY)
                .in(SecurityScheme.In.QUERY)
                .description("API Key query parameter");

        // 🔑 Basic Authentication (username/password)
        SecurityScheme basicAuthScheme = new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("basic")
                .description("Basic authentication with username and password");

        // 🏗️ OpenAPI Instance
        return new OpenAPI()
                // Servers
                .addServersItem(new Server().url("http://localhost:8080").description("Local Server"))
                .addServersItem(new Server().url("https://api.bloggingplatform.com").description("Production Server"))

                // Security Components
                .components(new Components()
                        .addSecuritySchemes("BearerAuth", bearerScheme)
                        .addSecuritySchemes("ApiKeyHeader", apiKeyHeaderScheme)
                        .addSecuritySchemes("ApiKeyQuery", apiKeyQueryScheme)
                        .addSecuritySchemes("BasicAuth", basicAuthScheme)
                )

                // Apply security globally (optional)
                .addSecurityItem(new SecurityRequirement().addList("BearerAuth"))
                .addSecurityItem(new SecurityRequirement().addList("ApiKeyHeader"))
                .addSecurityItem(new SecurityRequirement().addList("ApiKeyQuery"))
                .addSecurityItem(new SecurityRequirement().addList("BasicAuth"))

                // API Info
                .info(new Info()
                        .title("Blogging Application - Backend Project")
                        .description("Backend project developed as part of learning Spring Boot & REST APIs")
                        .version("3.0")
                        .contact(new Contact()
                                .name("Divya Chipade")
                                .email("chipadedivya09@gmail.com")
                                .url("https://www.linkedin.com/in/divyachipade")
                        )
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0")
                        )
                )

                // Tags Example
                .addTagsItem(new Tag().name("Users").description("Operations related to Users"))
                .addTagsItem(new Tag().name("Posts").description("Operations related to Blog Posts"))
                .addTagsItem(new Tag().name("Comments").description("Operations related to Comments"))

                // External Documentation
                .externalDocs(new ExternalDocumentation()
                        .description("Project GitHub Repository")
                        .url("https://github.com/DivyaChipade/BloggingPlatform")
                );
    }
}
