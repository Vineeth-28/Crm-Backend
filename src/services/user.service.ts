import type { CreateUserDto } from "../dtos/user.dto.js";
import UserRepository from "../repositories/user.repository.js";
import { user } from "@prisma/client";
import { SALT_ROUNDS } from "../config/server.config.js";
import bcrypt from "bcryptjs";
import { generateJwt } from "../utils/auth.utils.js";
import { SignInDto } from "../dtos/sign.dto.js";
import { AppError } from "../errors/app.error.js";
import { StatusCodes } from "http-status-codes";

class UserService {
  private userRepository: UserRepository;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  async get(id: string): Promise<user | null> {
    return this.userRepository.get(id);
  }

  async getAll(): Promise<user[]> {
    return this.userRepository.getAll();
  }

  async create(userDetails: CreateUserDto): Promise<user> {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    userDetails.password = await bcrypt.hash(userDetails.password, salt);
    return this.userRepository.create(userDetails);
  }

  async signIn(signInDetails: SignInDto): Promise<string> {
    const user = await this.userRepository.getUserByEmail(signInDetails.email);

    if (!user) {
      throw new AppError("User not found", StatusCodes.NOT_FOUND);
    }

    if (!user.password) {
      throw new AppError("Invalid credentials", StatusCodes.UNAUTHORIZED);
    }

    const doesPasswordMatch = await bcrypt.compare(
      signInDetails.password,
      user.password,
    );

    if (!doesPasswordMatch) {
      throw new AppError("Wrong password", StatusCodes.UNAUTHORIZED);
    }

    const jwt = generateJwt({
      id: user.id,
      email: user.email,
      role: user.roles, // Check if your schema uses 'role' or 'roles'
    });

    return jwt;
  }
}

export default UserService;
