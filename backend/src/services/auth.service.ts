import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { getJwtSecret } from "../config/env";
import User from "../models/user.model";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export class AuthService {
  async register(data: RegisterInput) {
    const { name, email, password } = data;

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "user",
    });

    const token = this.generateToken(user._id.toString(), user.role);

    return {
      user: this.formatUser(user),
      token,
    };
  }

  async login(data: LoginInput) {
    const { email, password } = data;

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const token = this.generateToken(user._id.toString(), user.role);

    return {
      user: this.formatUser(user),
      token,
    };
  }

  private generateToken(userId: string, role: string) {
    return jwt.sign({ id: userId, role }, getJwtSecret(), { expiresIn: "1d" });
  }

  private formatUser(user: any) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}

export default new AuthService();
