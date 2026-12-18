const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const { userService } = require('../services');
const exclude = require('../utils/exclude');

async function login(req, res, next) {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      return res.status(401).json({
        status: 'fail',
        message: info.message,
      });
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }

      return res.status(200).json({
        status: 'ok',
        message: 'Login success',
        data: exclude(user, ['password', 'createdAt', 'updatedAt', 'deletedAt']),
      });
    });
  })(req, res, next);
}

async function loginJwt(req, res, next) {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      return res.status(401).json({
        status: 'fail',
        message: info.message,
      });
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }

      passport.authenticate('jwt', { session: false }, async (jwtAuthErr) => {
        if (jwtAuthErr || !user) {
          return res.status(500).json({ status: 'fail', message: 'Authentication failed' });
        }

        const token = jwt.sign({ fullname: user.fullname }, process.env.JWT_SECRET, {
          expiresIn: '1h',
        });

        return res.status(200).json({
          status: 'ok',
          data: {
            user: exclude(user, ['password', 'createdAt', 'updatedAt', 'deletedAt']),
            token,
          },
        });
      })(req, res);
    });
  })(req, res, next);
}

function check(req, res) {
  return res.status(200).json({
    status: 'ok',
    data: req.user ?? null,
  });
}

/* async function loginJWT(req, res) {
  try {
    const { email, password } = req.body;

    const user = await userService.findByEmail(email);

    if (!user) {
      throw new Error('Invalid Credential');
    }

    const compare = await bcrypt.compare(password, user.password);

    if (!compare) {
      throw new Error('Invalid Credential');
    }

    const { fullname } = user;

    const token = jwt.sign({ fullname }, secretKey, { expiresIn: '1h' });

    const {
      id,
      profilePicture,
      gender,
      disabilityId,
      skills,
      experience,
      certification,
      preferredJob,
      linkedAccounts,
      contact,
      cv,
    } = user;

    res.status(200).json({
      status: 'ok',
      user: {
        id,
        profilePicture,
        gender,
        disabilityId,
        skills,
        experience,
        certification,
        preferredJob,
        linkedAccounts,
        contact,
        cv,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({
      status: 'fail',
      message: err.message,
    });
  }
} */

// Pindahin logic ini ke service? (ex: auth.service.js)
async function register(req, res) {
  try {
    const { fullname, email, password } = req.body;

    if (typeof fullname !== 'string' || !fullname.trim() || typeof email !== 'string'
      || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ status: 'fail', message: 'Enter a name, valid email and password of at least 8 characters.' });
    }
    const exists = await userService.findByEmail(email);

    if (exists) {
      return res.status(409).json({ status: 'fail', message: 'Email has already been used' });
    }

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await userService.create({
      fullname,
      email,
      password: passwordHash,
    });

    return req.logIn(user, (err) => {
      if (err) {
        return res.status(500).json({ status: 'fail', message: 'Session creation failed' });
      }
      return res.status(201).json({
        status: 'ok',
        data: exclude(user, ['password', 'createdAt', 'updatedAt', 'deletedAt']),
      });
    });

    // const token = jwt.sign({ fullname }, secretKey, { expiresIn: '1h' });
  } catch (err) {
    return res.status(500).json({
      status: 'fail',
      message: err.message,
    });
  }
}

function logout(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    return res.status(200).json({
      status: 'ok',
      message: 'Logout success',
    });
  });
}

module.exports = {
  login,
  loginJwt,
  check,
  register,
  logout,
};
