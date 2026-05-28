import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const workflowANodes = [
  { id: 'n-start', type: 'start', position: { x: 300, y: 50 }, data: { label: 'Examen effectué', params: {} } },
  { id: 'n-wait-7', type: 'wait', position: { x: 300, y: 170 }, data: { label: 'Attendre 7 jours', params: { days: 7 } } },
  { id: 'n-cond-email', type: 'condition', position: { x: 300, y: 290 }, data: { label: 'Email connu ?', params: { conditionKey: 'has_email' } } },
  { id: 'n-send-email', type: 'send_email', position: { x: 100, y: 430 }, data: { label: 'Envoi Email', params: { subject: 'Règlement de votre examen', body: 'Bonjour, nous vous rappelons que le règlement de votre examen est en attente. Merci de vous acquitter de cette somme dans les meilleurs délais.' } } },
  { id: 'n-cond-bounce', type: 'condition', position: { x: 100, y: 570 }, data: { label: 'Mail rejeté ?', params: { conditionKey: 'email_bounced' } } },
  { id: 'n-cond-whatsapp-1', type: 'condition', position: { x: 0, y: 710 }, data: { label: 'A WhatsApp ?', params: { conditionKey: 'has_whatsapp' } } },
  { id: 'n-send-whatsapp', type: 'send_whatsapp', position: { x: -120, y: 850 }, data: { label: 'Envoi WhatsApp', params: { body: 'Bonjour, rappel concernant le règlement de votre examen.' } } },
  { id: 'n-send-sms-fallback', type: 'send_sms', position: { x: 120, y: 850 }, data: { label: 'Envoi SMS', params: { body: 'Rappel règlement examen anapath. Contactez votre laboratoire.' } } },
  { id: 'n-cond-whatsapp-2', type: 'condition', position: { x: 500, y: 430 }, data: { label: 'A WhatsApp ?', params: { conditionKey: 'has_whatsapp' } } },
  { id: 'n-send-whatsapp-2', type: 'send_whatsapp', position: { x: 400, y: 570 }, data: { label: 'Envoi WhatsApp', params: { body: 'Bonjour, rappel concernant le règlement de votre examen.' } } },
  { id: 'n-send-sms-2', type: 'send_sms', position: { x: 600, y: 570 }, data: { label: 'Envoi SMS', params: { body: 'Rappel règlement examen anapath. Contactez votre laboratoire.' } } },
  { id: 'n-wait-15', type: 'wait', position: { x: 300, y: 990 }, data: { label: 'Attendre 8 jours (J+15)', params: { days: 8 } } },
  { id: 'n-send-postal', type: 'send_postal', position: { x: 300, y: 1110 }, data: { label: 'Envoi Courrier postal', params: { body: 'Madame, Monsieur, malgré nos précédentes relances, votre règlement reste en attente...' } } },
  { id: 'n-wait-30', type: 'wait', position: { x: 300, y: 1230 }, data: { label: 'Attendre 15 jours (J+30)', params: { days: 15 } } },
  { id: 'n-end', type: 'end', position: { x: 300, y: 1350 }, data: { label: 'Fin', params: {} } },
];

const workflowAEdges = [
  { id: 'e1', source: 'n-start', target: 'n-wait-7' },
  { id: 'e2', source: 'n-wait-7', target: 'n-cond-email' },
  { id: 'e3', source: 'n-cond-email', target: 'n-send-email', sourceHandle: 'yes', label: 'Oui' },
  { id: 'e4', source: 'n-cond-email', target: 'n-cond-whatsapp-2', sourceHandle: 'no', label: 'Non' },
  { id: 'e5', source: 'n-send-email', target: 'n-cond-bounce' },
  { id: 'e6', source: 'n-cond-bounce', target: 'n-cond-whatsapp-1', sourceHandle: 'yes', label: 'Oui' },
  { id: 'e7', source: 'n-cond-bounce', target: 'n-wait-15', sourceHandle: 'no', label: 'Non' },
  { id: 'e8', source: 'n-cond-whatsapp-1', target: 'n-send-whatsapp', sourceHandle: 'yes', label: 'Oui' },
  { id: 'e9', source: 'n-cond-whatsapp-1', target: 'n-send-sms-fallback', sourceHandle: 'no', label: 'Non' },
  { id: 'e10', source: 'n-cond-whatsapp-2', target: 'n-send-whatsapp-2', sourceHandle: 'yes', label: 'Oui' },
  { id: 'e11', source: 'n-cond-whatsapp-2', target: 'n-send-sms-2', sourceHandle: 'no', label: 'Non' },
  { id: 'e12', source: 'n-send-whatsapp', target: 'n-wait-15' },
  { id: 'e13', source: 'n-send-sms-fallback', target: 'n-wait-15' },
  { id: 'e14', source: 'n-send-whatsapp-2', target: 'n-wait-15' },
  { id: 'e15', source: 'n-send-sms-2', target: 'n-wait-15' },
  { id: 'e16', source: 'n-wait-15', target: 'n-send-postal' },
  { id: 'e17', source: 'n-send-postal', target: 'n-wait-30' },
  { id: 'e18', source: 'n-wait-30', target: 'n-end' },
];

const workflowBNodes = [
  { id: 'n-start', type: 'start', position: { x: 300, y: 50 }, data: { label: 'Examen effectué', params: {} } },
  { id: 'n-wait-3', type: 'wait', position: { x: 300, y: 170 }, data: { label: 'Attendre 3 jours', params: { days: 3 } } },
  { id: 'n-send-email-1', type: 'send_email', position: { x: 300, y: 290 }, data: { label: '1er rappel Email', params: { subject: 'Rappel : règlement examen en attente', body: 'Bonjour, nous vous rappelons que votre règlement est en attente.' } } },
  { id: 'n-wait-7', type: 'wait', position: { x: 300, y: 410 }, data: { label: 'Attendre 7 jours', params: { days: 7 } } },
  { id: 'n-send-email-2', type: 'send_email', position: { x: 300, y: 530 }, data: { label: '2e rappel Email', params: { subject: 'Dernier rappel : règlement examen', body: 'Bonjour, sans règlement de votre part sous 7 jours, votre dossier sera transmis à notre service de recouvrement.' } } },
  { id: 'n-end', type: 'end', position: { x: 300, y: 650 }, data: { label: 'Fin', params: {} } },
];

const workflowBEdges = [
  { id: 'e1', source: 'n-start', target: 'n-wait-3' },
  { id: 'e2', source: 'n-wait-3', target: 'n-send-email-1' },
  { id: 'e3', source: 'n-send-email-1', target: 'n-wait-7' },
  { id: 'e4', source: 'n-wait-7', target: 'n-send-email-2' },
  { id: 'e5', source: 'n-send-email-2', target: 'n-end' },
];

async function main() {
  console.log('Seeding database...');

  const workflowA = await prisma.workflow.create({
    data: {
      name: 'Standard 30 jours',
      nodes: JSON.stringify(workflowANodes),
      edges: JSON.stringify(workflowAEdges),
    },
  });
  console.log(`Created workflow A: ${workflowA.id}`);

  const workflowB = await prisma.workflow.create({
    data: {
      name: 'Express email uniquement',
      nodes: JSON.stringify(workflowBNodes),
      edges: JSON.stringify(workflowBEdges),
    },
  });
  console.log(`Created workflow B: ${workflowB.id}`);

  const john = await prisma.patient.create({
    data: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+33612345678',
      hasWhatsApp: true,
      workflowId: workflowA.id,
      currentNodeId: 'n-wait-15',
      completedNodeIds: JSON.stringify(['n-start', 'n-wait-7', 'n-cond-email', 'n-send-email', 'n-cond-bounce']),
    },
  });
  console.log(`Created patient: ${john.firstName} ${john.lastName}`);

  const jane = await prisma.patient.create({
    data: {
      firstName: 'Jane',
      lastName: 'Doe',
      email: null,
      phone: '+33798765432',
      hasWhatsApp: false,
      workflowId: workflowB.id,
      currentNodeId: 'n-wait-3',
      completedNodeIds: JSON.stringify(['n-start']),
    },
  });
  console.log(`Created patient: ${jane.firstName} ${jane.lastName}`);

  const alice = await prisma.patient.create({
    data: {
      firstName: 'Alice',
      lastName: 'Martin',
      email: 'alice.martin@example.com',
      phone: '+33612987654',
      hasWhatsApp: false,
      workflowId: workflowB.id,
      currentNodeId: null,
      completedNodeIds: JSON.stringify(['n-start', 'n-wait-3', 'n-send-email-1', 'n-wait-7', 'n-send-email-2', 'n-end']),
    },
  });
  console.log(`Created patient: ${alice.firstName} ${alice.lastName}`);

  // Workflow B — étape temporisation 1 (n-wait-3 : attend 3 jours avant 1er email)
  const marc = await prisma.patient.create({
    data: {
      firstName: 'Marc',
      lastName: 'Dupont',
      email: 'marc.dupont@example.com',
      phone: '+33677112233',
      hasWhatsApp: false,
      workflowId: workflowB.id,
      currentNodeId: 'n-wait-3',
      completedNodeIds: JSON.stringify(['n-start']),
    },
  });
  console.log(`Created patient: ${marc.firstName} ${marc.lastName}`);

  // Workflow B — étape temporisation 2 (n-wait-7 : 1er email envoyé, attend 7 jours avant 2e email)
  const sophie = await prisma.patient.create({
    data: {
      firstName: 'Sophie',
      lastName: 'Bernard',
      email: 'sophie.bernard@example.com',
      phone: null,
      hasWhatsApp: true,
      workflowId: workflowB.id,
      currentNodeId: 'n-wait-7',
      completedNodeIds: JSON.stringify(['n-start', 'n-wait-3', 'n-send-email-1']),
    },
  });
  console.log(`Created patient: ${sophie.firstName} ${sophie.lastName}`);

  console.log('Seed complete.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
