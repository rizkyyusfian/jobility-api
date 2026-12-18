const prisma = require('../utils/lib/prisma');

async function findAll(userId) {
  const applications = await prisma.application.findMany({ where: { userId }, include: { job: { select: { title: true } } }, orderBy: { dateApplied: "desc" } });

  return applications;
}

async function find(id, userId) {
  const applicationId = parseInt(id, 10);

  if (Number.isNaN(applicationId)) {
    throw new Error('Invalid application ID');
  }

  const application = await prisma.application.findFirstOrThrow({
    where: {
      id: applicationId,
      userId,
    },
  });

  return application;
}

async function create(data) {
  const { jobId, userId } = data;

  const isExists = await prisma.application.findFirst({
    where: {
      jobId,
      userId,
    },
  });

  if (isExists) {
    throw new Error('Application already exists');
  }

  const application = await prisma.application.create({
    data,
  });

  return application;
}

async function update(id, userId, data) {
  const applicationId = parseInt(id, 10);

  if (Number.isNaN(applicationId)) {
    throw new Error('Invalid application ID');
  }

  const application = await prisma.application.update({
    where: {
      id: applicationId,
      userId,
    },
    data,
  });

  return application;
}

module.exports = {
  findAll,
  find,
  create,
  update,
};
