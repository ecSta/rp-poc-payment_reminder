import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { WorkflowsModule } from './workflows/workflows.module';
import { PatientsModule } from './patients/patients.module';

@Module({
  imports: [PrismaModule, WorkflowsModule, PatientsModule],
})
export class AppModule {}
