'use strict';

const { expect } = require('chai');
const fs = require('fs');
const path = require('path');

const MODULE_PATH = path.join(__dirname, '../public/world/modules/new-year-tree.js');

describe('Cây đầu năm', function () {
  let getTreeAge;

  before(async function () {
    const source = fs.readFileSync(MODULE_PATH, 'utf8');
    ({ getTreeAge } = await import('data:text/javascript,' + encodeURIComponent(source)));
  });

  function atVietnam(isoLocalTime) {
    return getTreeAge(Date.parse(isoLocalTime + '+07:00'));
  }

  it('đếm ngày theo giờ Việt Nam, ngày trồng là ngày thứ 1', function () {
    expect(atVietnam('2027-01-01T00:00:00').dayNumber).to.equal(1);
    expect(atVietnam('2027-01-01T23:59:59').dayNumber).to.equal(1);
    expect(atVietnam('2027-01-02T00:00:00').dayNumber).to.equal(2);
    expect(atVietnam('2028-01-01T08:00:00').dayNumber).to.equal(366);
  });

  it('là mầm trong 30 ngày, lớn hẳn sau hai năm rồi thôi cao', function () {
    expect(atVietnam('2027-01-30T12:00:00').stage).to.equal('sprout');
    expect(atVietnam('2027-01-31T12:00:00').stage).to.equal('young');
    expect(atVietnam('2028-12-31T12:00:00')).to.include({ stage: 'grown', progress: 1 });
    expect(atVietnam('2040-01-01T12:00:00').progress).to.equal(1);
  });

  it('đồng hồ máy chạy sai về trước ngày trồng thì vẫn là mầm', function () {
    expect(atVietnam('2026-06-01T12:00:00')).to.include({ dayNumber: 1, stage: 'sprout', progress: 0 });
  });
});
