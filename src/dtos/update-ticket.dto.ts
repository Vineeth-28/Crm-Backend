import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";
import { TicketStatus } from "@prisma/client";

export class UpdateTicketDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  title?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  description?: string;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  ticketPriority?: number;

  @IsEnum(TicketStatus)
  @IsOptional()
  status?: TicketStatus;

  @IsEmail()
  @IsOptional()
  assignedTo?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  clientName?: string;
}
