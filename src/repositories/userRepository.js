'use strict';

class UserRepository {
  constructor() {
    this.users = new Map();
    this.sequence = 0;
  }

  insert(fields) {
    this.sequence += 1;
    const user = { id: `user_${this.sequence}`, ...fields };
    this.users.set(user.id, user);
    return user;
  }

  findById(id) {
    return this.users.get(id) || null;
  }

  findByEmail(email) {
    return this.findAll().find((user) => user.email === email) || null;
  }

  findAll() {
    return [...this.users.values()];
  }
}

module.exports = UserRepository;
