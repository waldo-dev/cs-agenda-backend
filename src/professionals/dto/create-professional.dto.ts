import { IsString, IsOptional, IsEmail, IsUUID, MaxLength } from 'class-validator';

export class CreateProfessionalDto {
  @IsUUID()
  companyId: string;

  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @IsOptional()
  isActive?: boolean;
}

