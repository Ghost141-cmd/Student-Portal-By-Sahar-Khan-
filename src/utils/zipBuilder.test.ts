import test from 'node:test';
import assert from 'node:assert/strict';
import { buildZipArchive, computeCrc32 } from './zipBuilder';

test('computeCrc32 matches standard IEEE CRC32 for "123456789"', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('buildZipArchive generates valid local header, central directory, and EOCD markers', () => {
  const zip = buildZipArchive([
    { path: 'build.gradle', content: 'plugins {}' },
    { path: 'app/src/main/AndroidManifest.xml', content: '<manifest/>' },
  ]);

  const view = new DataView(zip.buffer);
  // Starts with PK\x03\x04 local file header signature
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // Ends with PK\x05\x06 End of Central Directory signature
  assert.equal(view.getUint32(zip.length - 22, true), 0x06054b50);
  // Total entries = 2
  assert.equal(view.getUint16(zip.length - 12, true), 2);
});
