package com.orderplatform.users.service;

import com.orderplatform.users.model.User;
import com.orderplatform.users.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class UserService {

    private static final Comparator<User> BY_FULL_NAME =
            Comparator.comparing(User::fullName, String.CASE_INSENSITIVE_ORDER);

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Returns every user sorted alphabetically by full name, so the list is stable
     * regardless of how the database returns its rows.
     */
    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll().stream()
                .map(entity -> entity.toUser())
                .sorted(BY_FULL_NAME)
                .toList();
    }
}
