import { IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { VALID, type Priority } from '../../ai/ai.utils.js';

export class CreateTaskDto {
  @IsString({ message: 'Judul harus berupa teks' })
  @MinLength(3, { message: 'Judul minimal 3 karakter' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title: string;

  @IsOptional()
  @IsString({ message: 'Deskripsi harus berupa teks' })
  @MaxLength(500, { message: 'Deskripsi maksimal 500 karakter' })
  description?: string;

  // Nilai prioritas dibatasi ke daftar yang sama dengan VALID di src/ai/ai.utils.ts
  @IsOptional()
  @IsIn(VALID, { message: 'Prioritas harus low, medium, atau high' })
  priority?: Priority;

  @IsOptional()
  @IsBoolean({ message: 'Status selesai harus true atau false' })
  selesai?: boolean;
}
