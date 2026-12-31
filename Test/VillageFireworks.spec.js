'use strict';

const { expect } = require('chai');
const fs = require('fs');
const path = require('path');

const MODULE_PATH = path.join(__dirname, '../public/world/modules/fireworks.js');

describe('Pháo hoa giao thừa', function () {
  let getFireworksPhase;

  before(async function () {
    const source = fs.readFileSync(MODULE_PATH, 'utf8');
    ({ getFireworksPhase } = await import('data:text/javascript,' + encodeURIComponent(source)));
  });

  function atVietnam(isoLocalTime) {
    return getFireworksPhase(Date.parse(isoLocalTime + '+07:00'));
  }

  it('bắn thưa từ 20:00, dày lúc sang năm, nghỉ lúc 01:00', function () {
    expect(atVietnam('2026-12-31T19:59:59')).to.equal('off');
    expect(atVietnam('2026-12-31T20:00:00')).to.equal('eve');
    expect(atVietnam('2026-12-31T23:59:59')).to.equal('eve');
    expect(atVietnam('2027-01-01T00:00:00')).to.equal('midnight');
    expect(atVietnam('2027-01-01T00:15:00')).to.equal('eve');
    expect(atVietnam('2027-01-01T01:00:00')).to.equal('off');
  });

  it('các đêm khác thì không có', function () {
    expect(atVietnam('2026-12-30T23:00:00')).to.equal('off');
    expect(atVietnam('2027-01-01T20:00:00')).to.equal('off');
    expect(atVietnam('2027-01-31T21:00:00')).to.equal('off');
  });
});
