import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';

@Injectable()
export class WorkflowsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const workflows = await this.prisma.workflow.findMany({
      orderBy: { updatedAt: 'desc' },
      select: { id: true, name: true, createdAt: true, updatedAt: true },
    });
    return workflows;
  }

  async findOne(id: string) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id } });
    if (!workflow) throw new NotFoundException(`Workflow ${id} introuvable`);
    return {
      ...workflow,
      nodes: JSON.parse(workflow.nodes),
      edges: JSON.parse(workflow.edges),
    };
  }

  async create(dto: CreateWorkflowDto) {
    const workflow = await this.prisma.workflow.create({
      data: {
        name: dto.name,
        nodes: JSON.stringify(dto.nodes ?? []),
        edges: JSON.stringify(dto.edges ?? []),
      },
    });
    return {
      ...workflow,
      nodes: JSON.parse(workflow.nodes),
      edges: JSON.parse(workflow.edges),
    };
  }

  async update(id: string, dto: UpdateWorkflowDto) {
    await this.findOne(id);
    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.nodes !== undefined) data.nodes = JSON.stringify(dto.nodes);
    if (dto.edges !== undefined) data.edges = JSON.stringify(dto.edges);

    const workflow = await this.prisma.workflow.update({ where: { id }, data });
    return {
      ...workflow,
      nodes: JSON.parse(workflow.nodes),
      edges: JSON.parse(workflow.edges),
    };
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.workflow.delete({ where: { id } });
    return { deleted: true };
  }
}
