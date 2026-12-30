'use strict';

const { expect } = require('chai');
const fs = require('fs');
const path = require('path');

const MODULE_PATH = path.join(__dirname, '../public/world/modules/daylight.js');

describe('Ngày và đêm trong làng', function () {
  let getNightAmount;

  before(async function () {
    // The browser module has no imports, so it can be loaded as a data URL from CommonJS.
    const source = fs.readFileSync(MODULE_PATH, 'utf8');
    ({ getNightAmount } = await import('data:text/javascript,' + encodeURIComponent(source)));
  });

  function atVietnamHour(hour) {
    return getNightAmount(Date.UTC(2026, 11, 30) + (hour - 7) * 3600000);
  }

  it('theo giờ Việt Nam: trưa sáng, khuya tối', function () {
    expect(atVietnamHour(12)).to.equal(0);
    expect(atVietnamHour(0)).to.equal(1);
    expect(atVietnamHour(23.9)).to.equal(1);
  });

  it('bình minh và hoàng hôn chuyển dần, không nhảy', function () {
    expect(atVietnamHour(5.75)).to.be.closeTo(0.5, 0.001);
    expect(atVietnamHour(18)).to.be.closeTo(0.5, 0.001);
    for (let hour = 0; hour < 24; hour += 1 / 60) {
      expect(Math.abs(atVietnamHour(hour + 1 / 60) - atVietnamHour(hour)), 'giờ ' + hour).to.be.below(0.03);
    }
  });
});
