import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImportSessionEntity } from './import-session.entity';
import { ImportSessionService } from './import-session.service';

/**
 * Import session persistence feature.
 */
@Module({
  imports: [TypeOrmModule.forFeature([ImportSessionEntity])],
  providers: [ImportSessionService],
  exports: [ImportSessionService],
})
export class ImportSessionModule {}
