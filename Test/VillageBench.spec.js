'use strict';

const { expect } = require('chai');
const fs = require('fs');
const path = require('path');

const MODULE_PATH = path.join(__dirname, '../public/world/modules/bench.js');
const BENCH = { x: 586, y: 392 };
const LAKE_CENTER = { x: 490, y: 340 };

describe('Ghế bên hồ', function () {
  let getSeatView;

  before(async function () {
    const source = fs.readFileSync(MODULE_PATH, 'utf8');
    ({ getSeatView } = await import('data:text/javascript,' + encodeURIComponent(source)));
  });

  // Same transform as render() in world.js: the 1000x680 map is centred, then moved and scaled.
  function toScreen(point, width, height) {
    const view = getSeatView(width, height);
    return { x: width / 2 + view.x + (point.x - 500) * view.scale, y: height / 2 + view.y + (point.y - 340) * view.scale };
  }

  for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1200, 800], [2560, 1440]]) {
    it(`ngồi xuống thì thấy cả ghế lẫn hồ ở màn hình ${width}x${height}`, function () {
      for (const point of [BENCH, LAKE_CENTER]) {
        const screen = toScreen(point, width, height);
        expect(screen.x).to.be.within(0, width);
        expect(screen.y).to.be.within(0, height);
      }
    });
  }
});
