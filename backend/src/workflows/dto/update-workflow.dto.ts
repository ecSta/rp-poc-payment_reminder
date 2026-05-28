import { IsString, IsArray, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class UpdateWorkflowDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsArray()
  nodes?: object[];

  @IsOptional()
  @IsArray()
  edges?: object[];
}
