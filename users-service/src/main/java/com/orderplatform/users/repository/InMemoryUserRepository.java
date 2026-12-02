package com.orderplatform.users.repository;

import com.orderplatform.users.model.User;
import com.orderplatform.users.model.UserRole;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Development store with fixed sample data. A database-backed implementation
 * replaces it in the local database phase, without changing UserRepository.
 */
@Repository
public class InMemoryUserRepository implements UserRepository {

    private static final List<User> USERS = List.of(
            new User("u-001", "Ava Chen", "ava.chen@example.com", UserRole.Customer),
            new User("u-002", "Marcus Reed", "marcus.reed@example.com", UserRole.Admin),
            new User("u-003", "Priya Nair", "priya.nair@example.com", UserRole.Support),
            new User("u-004", "Diego Alvarez", "diego.alvarez@example.com", UserRole.Customer)
    );

    @Override
    public List<User> findAll() {
        return USERS;
    }
}
