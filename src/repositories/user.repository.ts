import { PrismaClient, Role, user } from "@prisma/client";
import type { CreateUserDto } from "../dtos/user.dto.js";
const prisma = new PrismaClient();

class UserRepository {
  async create(userDetails: CreateUserDto): Promise<user> {
    return prisma.user.create({
      data: {
        name: userDetails.name,
        email: userDetails.email,
        password: userDetails.password,
      },
    });
  }
  async get(userId: string): Promise<user | null> {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
    return user;
  }
  async getAll(): Promise<user[]> {
    const users = await prisma.user.findMany();
    return users;
  }



  async getUserByEmail(userEmail:string ):Promise<user|null>{
        const user = await prisma.user.findUnique({
      where: {
        email:userEmail
      },
    });
    return user;
  }

  async getAvailableEngineer(): Promise<user | null> {
    const engineers = await prisma.user.findMany({
      where: { roles: { has: Role.ENGINEER } },
    });

    engineers.sort((first, second) => {
      const workloadDifference =
        first.ticketsAssigned.length - second.ticketsAssigned.length;
      return workloadDifference || first.id.localeCompare(second.id);
    });

    return engineers[0] ?? null;
  }

  async addCreatedTicket(userId: string, ticketId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { ticketsCreated: { push: ticketId } },
    });
  }

  async addAssignedTicket(userId: string, ticketId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { ticketsAssigned: { push: ticketId } },
    });
  }

  async removeAssignedTicket(userId: string, ticketId: string): Promise<void> {
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { ticketsAssigned: true },
    });

    if (!existingUser) {
      return;
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        ticketsAssigned: {
          set: existingUser.ticketsAssigned.filter((id) => id !== ticketId),
        },
      },
    });
  }

  async delete() {}
  async update() {}
}

export default UserRepository;
