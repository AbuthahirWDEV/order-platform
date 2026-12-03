package com.orderplatform.users.service;

import com.orderplatform.users.model.User;
import com.orderplatform.users.model.UserEntity;
import com.orderplatform.users.model.UserRole;
import com.orderplatform.users.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void getAllUsers_returnsUsersSortedByFullNameIgnoringCase() {
        when(userRepository.findAll()).thenReturn(List.of(
                new UserEntity("1", "priya nair", "p@example.com", UserRole.Support),
                new UserEntity("2", "Ava Chen", "a@example.com", UserRole.Customer),
                new UserEntity("3", "marcus Reed", "m@example.com", UserRole.Admin)
        ));

        List<User> result = userService.getAllUsers();

        assertThat(result)
                .extracting(User::fullName)
                .containsExactly("Ava Chen", "marcus Reed", "priya nair");
        verify(userRepository).findAll();
    }

    @Test
    void getAllUsers_whenRepositoryIsEmpty_returnsEmptyList() {
        when(userRepository.findAll()).thenReturn(List.of());

        assertThat(userService.getAllUsers()).isEmpty();
    }
}
