package com.orderplatform.users.repository;

import com.orderplatform.users.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

/** Spring Data generates the PostgreSQL queries for this interface. */
public interface UserRepository extends JpaRepository<UserEntity, String> {
}
