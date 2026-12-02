package com.orderplatform.users.repository;

import com.orderplatform.users.model.User;

import java.util.List;

public interface UserRepository {

    List<User> findAll();
}
