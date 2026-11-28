package controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.bloggingplatformwithadminpanel.blog.entities.User;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/users")
public class UserController {

    private static final Logger logger =
            LoggerFactory.getLogger(UserController.class);

    private final ObjectMapper mapper;

    public UserController(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> addUserInformation(
            @RequestPart("user") String userData,
            @RequestPart("file") MultipartFile file
    ) {

        logger.info("Add user request received");
        logger.info("File name : {}", file.getOriginalFilename());

        try {
            User user = mapper.readValue(userData, User.class);
            logger.info("User data is : {}", user);

            // TODO: save user & file
            return ResponseEntity.ok(user);

        } catch (JsonProcessingException e) {
            logger.error("Invalid user JSON", e);
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Invalid user JSON format");
        }
    }
}
