/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

const { expect } = require('chai');
const {
  prepareInsertData,
  prepareUpdateData,
  calculateTotalNextPage,
  isValidSampleStatus,
} = require('../SampleModuleFunctions');
const { SAMPLE_MODULE_STATUS } = require('../SampleModuleConstants');

const SAMPLE_MODULE_TEST_DATA = {
  SAMPLE_NAME: 'Sample name',
  SAMPLE_DESCRIPTION: 'Sample description',
  UPDATED_SAMPLE_NAME: 'Updated sample name',
};

describe('SampleModuleFunctions', function () {
  it('prepareInsertData should map payload and default active status', function () {
    const payload = {
      sampleName: SAMPLE_MODULE_TEST_DATA.SAMPLE_NAME,
      sampleDescription: SAMPLE_MODULE_TEST_DATA.SAMPLE_DESCRIPTION,
    };
    const result = prepareInsertData(payload);

    expect(result).to.deep.equal({
      sampleName: SAMPLE_MODULE_TEST_DATA.SAMPLE_NAME,
      sampleDescription: SAMPLE_MODULE_TEST_DATA.SAMPLE_DESCRIPTION,
      sampleStatus: SAMPLE_MODULE_STATUS.ACTIVE,
    });
  });

  it('prepareUpdateData should only keep updateable fields', function () {
    const payload = {
      sampleModuleId: 1,
      sampleName: SAMPLE_MODULE_TEST_DATA.UPDATED_SAMPLE_NAME,
      sampleStatus: SAMPLE_MODULE_STATUS.INACTIVE,
    };
    const result = prepareUpdateData(payload);

    expect(result).to.deep.equal({
      sampleName: SAMPLE_MODULE_TEST_DATA.UPDATED_SAMPLE_NAME,
      sampleStatus: SAMPLE_MODULE_STATUS.INACTIVE,
    });
  });

  it('calculateTotalNextPage should return remaining count for next page', function () {
    const result = calculateTotalNextPage(0, 10, 25);

    expect(result).to.equal(10);
  });

  it('calculateTotalNextPage should return zero when there is no next page', function () {
    const result = calculateTotalNextPage(20, 10, 25);

    expect(result).to.equal(0);
  });

  it('isValidSampleStatus should validate status values', function () {
    expect(isValidSampleStatus(SAMPLE_MODULE_STATUS.ACTIVE)).to.equal(true);
    expect(isValidSampleStatus(SAMPLE_MODULE_STATUS.INACTIVE)).to.equal(true);
    expect(isValidSampleStatus(999)).to.equal(false);
  });
});
