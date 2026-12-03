import test from 'node:test';
import assert from 'node:assert/strict';
import { DIGIT_CHOICES, createLock, formatTime, goldBars, isBetterRecord, stackBars } from '../js/game.js';
import { TEXT, pickLanguage } from '../js/i18n.js';

test('lock counts digits in the right place', async () => {
  const lock = await createLock(4, [7, 1, 8, 0]);
  assert.equal(await lock.check('7180'), 4);
  assert.equal(await lock.check('7100'), 3);
  assert.equal(await lock.check('1234'), 0);
  assert.equal(await lock.check('0817'), 0, 'right digits in the wrong place do not count');
});

test('lock keeps no readable trace of the combination', async () => {
  const lock = await createLock(4, [4, 2, 4, 2]);
  assert.deepEqual(Object.keys(lock), ['check']);
  assert.doesNotMatch(JSON.stringify(lock) + lock.check.toString(), /4242/);
});

test('random lock is a valid combination of every length', async () => {
  for (const length of DIGIT_CHOICES) {
    const lock = await createLock(length);
    const total = await Promise.all([...'0123456789'].map((d) => lock.check(d.repeat(length))));
    // Each position holds exactly one digit, so all-same guesses find each position once.
    assert.equal(total.reduce((a, b) => a + b, 0), length);
  }
});

test('formatTime pads minutes and seconds', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(75), '01:15');
  assert.equal(formatTime(600), '10:00');
});

test('records: fewer attempts first, then less time', () => {
  assert.ok(isBetterRecord({ attempts: 5, seconds: 90 }, null));
  assert.ok(isBetterRecord({ attempts: 4, seconds: 300 }, { attempts: 5, seconds: 10 }));
  assert.ok(isBetterRecord({ attempts: 5, seconds: 9 }, { attempts: 5, seconds: 10 }));
  assert.ok(!isBetterRecord({ attempts: 5, seconds: 10 }, { attempts: 5, seconds: 10 }));
  assert.ok(!isBetterRecord({ attempts: 6, seconds: 1 }, { attempts: 5, seconds: 10 }));
});

test('both languages define the same texts', () => {
  assert.deepEqual(Object.keys(TEXT.it).sort(), Object.keys(TEXT.en).sort());
});

test('language: saved choice, then browser language', () => {
  assert.equal(pickLanguage('en', 'it-IT'), 'en');
  assert.equal(pickLanguage(null, 'it-IT'), 'it');
  assert.equal(pickLanguage(null, 'de-DE'), 'en');
  assert.equal(pickLanguage('xx', 'it'), 'it');
});

test('gold bars: the sum of the digits, stacked in a pyramid', () => {
  assert.equal(goldBars('4071'), 12);
  assert.equal(goldBars('000'), 0);
  assert.equal(goldBars('999999'), 54);
  assert.deepEqual(stackBars(0), []);
  assert.deepEqual(stackBars(4), [
    { x: -1, row: 0 }, { x: 0, row: 0 }, { x: 1, row: 0 },
    { x: 0, row: 1 },
  ]);
  for (const count of [1, 12, 54]) {
    const bars = stackBars(count);
    assert.equal(bars.length, count);
    // Every row is shorter than the one below it.
    const rows = Object.values(Object.groupBy(bars, (bar) => bar.row)).map((row) => row.length);
    rows.slice(1).forEach((length, i) => assert.ok(length < rows[i]));
  }
});
