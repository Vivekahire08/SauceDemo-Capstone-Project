// src/utils/testData.js
module.exports = {
  users: {
    standard: {
      username: 'standard_user',
      password: 'secret_sauce',
    },
    lockedOut: {
      username: 'locked_out_user',
      password: 'secret_sauce',
    },
    problemUser: {
      username: 'problem_user',
      password: 'secret_sauce',
    },
    performanceGlitch: {
      username: 'performance_glitch_user',
      password: 'secret_sauce',
    },
    invalid: {
      username: 'invalid_user',
      password: 'wrong_password',
    },
  },
  checkout: {
    valid: {
      firstName: 'John',
      lastName: 'Doe',
      postalCode: '12345',
    },
    empty: {
      firstName: '',
      lastName: '',
      postalCode: '',
    },
  },
};
