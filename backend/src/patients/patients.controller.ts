import { Controller, Get, Param, Patch } from '@nestjs/common';
import { PatientsService } from './patients.service';

@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  findAll() {
    return this.patientsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Patch(':id/confirm-payment')
  confirmPayment(@Param('id') id: string) {
    return this.patientsService.confirmPayment(id);
  }
}
