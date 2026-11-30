/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */
require('dotenv').config();
const chai = require('chai');
const { checkResponseStatus } = require('./Common');

function getBaseUrl() {
  return process.env.BASE_URL || `http://0.0.0.0:${process.env.PORT}`;
}

async function loginStaff() {
  const body = {
    username: 'string',
    password: 'string',
  };
  return new Promise((resolve, reject) => {
    chai
      .request(getBaseUrl())
      .post(`/Staff/loginStaff`)
      .send(body)
      .end((err, res) => {
        if (err) {
          console.error(err);
          return reject(err);
        }
        if (!res) {
          return reject(new Error('loginStaff response is undefined'));
        }
        checkResponseStatus(res, 200);
        return resolve(res.body.data);
      });
  });
}

async function loginUser() {
  const body = {
    username: '1102Dadmin',
    password: 'string',
  };
  return new Promise((resolve, reject) => {
    chai
      .request(getBaseUrl())
      .post(`/AppUsers/loginUser`)
      .send(body)
      .end((err, res) => {
        if (err) {
          console.error(err);
          return reject(err);
        }
        if (!res) {
          return reject(new Error('loginUser response is undefined'));
        }
        checkResponseStatus(res, 200);
        return resolve(res.body.data);
      });
  });
}

async function loginCustomer() {
  const body = {
    phoneNumber: '0335647164',
    password: '123456789',
  };
  return new Promise((resolve, reject) => {
    chai
      .request(getBaseUrl())
      .post(`/AppUsers/loginUserByPhone`)
      .send(body)
      .end((err, res) => {
        if (err) {
          console.error(err);
          return reject(err);
        }
        if (!res) {
          return reject(new Error('loginCustomer response is undefined'));
        }
        checkResponseStatus(res, 200);
        return resolve(res.body.data);
      });
  });
}

async function loginCustomerCompany() {
  const body = {
    phoneNumber: '001070048317',
    password: '123456789',
  };
  return new Promise((resolve, reject) => {
    chai
      .request(getBaseUrl())
      .post(`/AppUsers/loginUserByPhone`)
      .send(body)
      .end((err, res) => {
        if (err) {
          console.error(err);
          return reject(err);
        }
        if (!res) {
          return reject(new Error('loginCustomerCompany response is undefined'));
        }
        checkResponseStatus(res, 200);
        return resolve(res.body.data);
      });
  });
}

async function loginUserDisablePayment() {
  const body = {
    username: '3701Sadmin',
    password: '123456789',
  };
  return new Promise((resolve, reject) => {
    chai
      .request(getBaseUrl())
      .post(`/AppUsers/loginUser`)
      .send(body)
      .end((err, res) => {
        if (err) {
          console.error(err);
          return reject(err);
        }
        if (!res) {
          return reject(new Error('loginUserDisablePayment response is undefined'));
        }
        checkResponseStatus(res, 200);
        return resolve(res.body.data);
      });
  });
}
module.exports = {
  loginStaff,
  loginUser,
  loginCustomer,
  loginCustomerCompany,
  loginUserDisablePayment,
};
