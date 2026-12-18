const { applicationService } = require('../services');

async function findAll(req, res) {
  try {
    const applications = await applicationService.findAll(req.user.id);

    // selalu return success meskipun applications.length === 0
    res.status(200).json({
      status: 'ok',
      msg: 'Successfully retrieved applications data',
      data: {
        applications,
      },
    });
  } catch (err) {
    res.status(err.code === 'P2025' ? 404 : 400).json({
      status: 'fail',
      message: 'Application request failed',
    });
  }
}

async function find(req, res) {
  try {
    const { id } = req.params;
    const application = await applicationService.find(id, req.user.id);
    res.status(200).json({
      status: 'ok',
      msg: 'Successfully retrieved a application data',
      data: {
        application,
      },
    });
  } catch (err) {
    res.status(err.code === 'P2025' ? 404 : 400).json({
      status: 'fail',
      message: 'Application request failed',
    });
  }
}

async function create(req, res) {
  try {
    const { jobId, coverLetter } = req.body;
    const userId = req.user.id;
    const status = 'Pending';
    const dateApplied = new Date();
    const application = await applicationService.create({
      jobId,
      userId,
      status,
      coverLetter,
      dateApplied,
    });
    res.status(201).json({
      status: 'ok',
      msg: 'Successfully created an application',
      data: {
        application,
      },
    });
  } catch (err) {
    res.status(err.code === 'P2025' ? 404 : 400).json({
      status: 'fail',
      message: 'Application request failed',
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    if (req.body.status !== 'Withdrawn') {
      return res.status(403).json({ status: 'fail', message: 'Applicants may only withdraw.' });
    }
    const application = await applicationService.update(id, req.user.id, { status: 'Withdrawn' });
    res.status(200).json({
      status: 'ok',
      msg: 'Successfully updated an application',
      data: {
        application,
      },
    });
  } catch (err) {
    res.status(err.code === 'P2025' ? 404 : 400).json({
      status: 'fail',
      message: 'Application request failed',
    });
  }
}

module.exports = {
  findAll,
  find,
  create,
  update,
};
