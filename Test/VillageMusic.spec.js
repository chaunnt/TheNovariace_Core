'use strict';

const { expect } = require('chai');
const fs = require('fs');
const path = require('path');

const MODULES_PATH = path.join(__dirname, '../public/world/modules');

function toDataUrl(source) {
  return 'data:text/javascript,' + encodeURIComponent(source);
}

describe('Nhạc trong làng', function () {
  let music;

  before(async function () {
    const fireworksUrl = toDataUrl(fs.readFileSync(path.join(MODULES_PATH, 'fireworks.js'), 'utf8'));
    const source = fs.readFileSync(path.join(MODULES_PATH, 'music.js'), 'utf8').replace('./fireworks.js', fireworksUrl);
    music = await import(toDataUrl(source));
  });

  it('giai điệu và hợp âm dài bằng nhau', function () {
    for (const song of [music.VILLAGE_SONG, music.NEW_YEAR_SONG]) {
      const melodyBeats = song.melody.reduce((total, note) => total + note[1], 0);
      // A pickup borrows its beats from the last bar.
      expect(melodyBeats, song.id).to.equal(song.chords.length * 4);
    }
  });

  it('bản năm mới chỉ vang lên đêm giao thừa, xen với bản thường', function () {
    const eve = Date.parse('2026-12-31T23:00:00+07:00');
    const ordinary = Date.parse('2027-01-02T23:00:00+07:00');
    expect([0, 1, 2].map(count => music.pickSong(eve, count).id)).to.deep.equal(['new-year', 'village', 'new-year']);
    expect([0, 1].map(count => music.pickSong(ordinary, count).id)).to.deep.equal(['village', 'village']);
  });
});
