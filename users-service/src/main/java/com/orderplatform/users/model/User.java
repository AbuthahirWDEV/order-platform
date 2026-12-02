package com.orderplatform.users.model;

/**
 * A user account as returned by the API. Jackson serializes record components
 * as JSON properties, so this produces camelCase fields such as fullName.
 */
public record User(String id, String fullName, String email, UserRole role) {
}
