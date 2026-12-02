package com.orderplatform.users.controller;

import com.orderplatform.users.model.User;
import com.orderplatform.users.model.UserRole;
import com.orderplatform.users.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserController.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @Test
    void listUsers_returnsJsonArrayOfUsers() throws Exception {
        when(userService.getAllUsers()).thenReturn(List.of(
                new User("u-001", "Ava Chen", "ava.chen@example.com", UserRole.Customer)
        ));

        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("u-001"))
                .andExpect(jsonPath("$[0].fullName").value("Ava Chen"))
                .andExpect(jsonPath("$[0].email").value("ava.chen@example.com"))
                .andExpect(jsonPath("$[0].role").value("Customer"));
    }
}
