'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { badRequest, conflict, notFound, unauthorized } = require('../utils/errors');
const { validateLogin, validateRegistration } = require('../utils/validators');

const ROLES = ['member', 'admin'];

function toPublicUser({ id, name, email, role }) {
  return { id, name, email, role };
}

class AuthService {
  constructor(userRepository, config) {
    this.users = userRepository;
    this.config = config;
  }

  async register(input) {
    const { name, email, password } = validateRegistration(input);
    const passwordHash = await bcrypt.hash(password, this.config.passwordRounds);
    if (this.users.findByEmail(email)) throw conflict('This email address is already registered');
    return this.users.insert({ name, email, passwordHash, role: 'member' });
  }

  createAdmin(input) {
    const { name, email, password } = validateRegistration(input);
    const passwordHash = bcrypt.hashSync(password, this.config.passwordRounds);
    return toPublicUser(this.users.insert({ name, email, passwordHash, role: 'admin' }));
  }

  async login(input) {
    const { email, password } = validateLogin(input);
    const user = this.users.findByEmail(email);
    if (!user) throw notFound('No account uses this email address');
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) throw unauthorized('Incorrect email or password');
    const token = jwt.sign({ role: user.role }, this.config.jwtSecret, {
      subject: user.id,
      expiresIn: this.config.tokenTtlSeconds,
    });
    return { token, user: toPublicUser(user) };
  }

  /** Resolves a token to the current state of its user. */
  verifyToken(token) {
    const payload = jwt.verify(token, this.config.jwtSecret, { algorithms: ['HS256'] });
    const user = this.users.findById(payload.sub);
    return { ...toPublicUser(user), role: payload.role };
  }

  listUsers() {
    return this.users.findAll().map(toPublicUser);
  }

  changeRole(id, role) {
    if (!ROLES.includes(role)) throw badRequest(`role must be one of ${ROLES.join(', ')}`);
    const user = this.users.findById(id);
    if (!user) throw notFound(`User ${id} does not exist`);
    user.role = role;
    return toPublicUser(user);
  }
}

module.exports = AuthService;
