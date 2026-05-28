import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const patients = await this.prisma.patient.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        hasWhatsApp: true,
        currentNodeId: true,
        workflowId: true,
        completedNodeIds: true,
        workflow: { select: { id: true, name: true, nodes: true } },
      },
    });

    const SEND_TYPES = ['send_email', 'send_sms', 'send_whatsapp', 'send_postal'];

    return patients.map((p) => {
      const completedIds: string[] = JSON.parse(p.completedNodeIds);
      const nodes: { id: string; type: string }[] = JSON.parse(p.workflow.nodes);
      const sendsDone = nodes.filter(
        (n) => completedIds.includes(n.id) && SEND_TYPES.includes(n.type),
      ).length;

      const status =
        sendsDone === 0 ? 'waiting'
        : sendsDone === 1 ? 'reminded_once'
        : 'reminded_multiple';

      const isCompleted = nodes.some(
        (n) => n.type === 'end' && completedIds.includes(n.id),
      );

      return {
        id: p.id,
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
        phone: p.phone,
        hasWhatsApp: p.hasWhatsApp,
        currentNodeId: p.currentNodeId,
        workflowId: p.workflowId,
        workflow: { id: p.workflow.id, name: p.workflow.name },
        status,
        isCompleted,
      };
    });
  }

  async confirmPayment(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: { workflow: true },
    });
    if (!patient) throw new NotFoundException(`Patient ${id} introuvable`);

    const nodes: { id: string; type: string; data?: { params?: { paymentStatus?: string } } }[] =
      JSON.parse(patient.workflow.nodes);

    const paidEndNode =
      nodes.find((n) => n.type === 'end' && n.data?.params?.paymentStatus === 'paid') ??
      nodes.find((n) => n.type === 'end');

    if (!paidEndNode) throw new NotFoundException('Aucun nœud de fin trouvé dans ce workflow');

    const completedIds: string[] = JSON.parse(patient.completedNodeIds);
    const newCompleted = completedIds.includes(paidEndNode.id)
      ? completedIds
      : [...completedIds, paidEndNode.id];

    const updated = await this.prisma.patient.update({
      where: { id },
      data: {
        currentNodeId: paidEndNode.id,
        completedNodeIds: JSON.stringify(newCompleted),
      },
      include: { workflow: true },
    });

    return {
      ...updated,
      completedNodeIds: JSON.parse(updated.completedNodeIds),
      workflow: {
        ...updated.workflow,
        nodes: JSON.parse(updated.workflow.nodes),
        edges: JSON.parse(updated.workflow.edges),
      },
    };
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: { workflow: true },
    });
    if (!patient) throw new NotFoundException(`Patient ${id} introuvable`);
    return {
      ...patient,
      completedNodeIds: JSON.parse(patient.completedNodeIds),
      workflow: {
        ...patient.workflow,
        nodes: JSON.parse(patient.workflow.nodes),
        edges: JSON.parse(patient.workflow.edges),
      },
    };
  }
}
