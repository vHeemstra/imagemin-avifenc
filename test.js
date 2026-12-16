import {promises as fs} from 'node:fs';
// import isJpg from 'is-jpg';
// import isPng from 'is-png';
import test from 'ava';
import imageminAvif from './index.js';

// TODO: better testing
test('convert a JPG into AVIF', async t => {
	const buffer = await fs.readFile(new URL('fixture.jpg', import.meta.url));
	const data = await imageminAvif()(buffer);
	// t.true(data.length < buffer.length);
	// t.true(isJpg(data));
	t.true(data.length > 0);
});

for (const option of ['cicp', 'nclx']) {
	for (const [description, value, expected] of [
		['omitted primaries', {t: 13, m: 1}, [2, 13, 1]],
		['omitted transfer', {p: 1, m: 1}, [1, 2, 1]],
		['omitted matrix', {p: 1, t: 13}, [1, 13, 2]],
		['explicit zero transfer', {p: 1, t: 0, m: 1}, [1, 0, 1]],
		['explicit zero matrix', {p: 1, t: 13, m: 0}, [1, 13, 0]],
		['complete object', {p: 1, t: 13, m: 1}, [1, 13, 1]],
		['complete array', [1, 13, 1], [1, 13, 1]],
	]) {
		test(`${option} with ${description}`, async t => {
			const input = await fs.readFile(new URL('fixture.jpg', import.meta.url));
			const output = await imageminAvif({[option]: value, yuv: 444, jobs: 1})(input);
			const offset = output.indexOf('colrnclx');
			t.not(offset, -1);
			// The nclx colour property holds three consecutive 16-bit values.
			t.deepEqual([
				output.readUInt16BE(offset + 8),
				output.readUInt16BE(offset + 10),
				output.readUInt16BE(offset + 12),
			], expected);
		});
	}
}

// test('throw error when a JPG is corrupt', async t => {
// 	const buffer = await fs.readFile(new URL('fixture-corrupt.jpg', import.meta.url));
// 	await t.throwsAsync(async () => {
// 		await imageminAvif()(buffer);
// 	}, {message: /Corrupt JPEG data/});
// });
