/**
 * Opt-in local build. Keep the upstream manifest, standard build and release
 * workflow unchanged, but package a separately installable personal add-on.
 *
 * IMPORTANT: the two editions still share Zotero preferences, reader hooks
 * and global state. Disable the official edition before installing/enabling
 * the personal one, and disable the personal one before enabling the official
 * one. This is not a second concurrently running reader.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';

await import('./build.mjs');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const build = join(root, 'build');
const standard = join(build, 'Zotero-OpenReader.xpi');
const personal = join(build, 'Zotero-OpenReader-Personal.xpi');
const zip = new AdmZip(standard);
const entry = zip.getEntry('manifest.json');
if (!entry) throw new Error('Built XPI is missing manifest.json');
const manifest = JSON.parse(entry.getData().toString('utf8'));
if (!manifest.applications?.zotero?.id) throw new Error('Built XPI has no Zotero add-on ID');
const originalId = manifest.applications.zotero.id;
const personalId = 'openreader-personal@local.invalid';
const personalUpdateUrl = 'https://raw.githubusercontent.com/Chenyu-Lou/Zotero-OpenReader/refs/heads/feature/openai-realtime/update-personal.json';
const personalUpdates = JSON.parse(readFileSync(join(root, 'update-personal.json'), 'utf8'));
if (Object.keys(personalUpdates.addons ?? {}).length !== 1
    || !Array.isArray(personalUpdates.addons?.[personalId]?.updates)
    || personalUpdates.addons[personalId].updates.length !== 0) {
  throw new Error('Personal update manifest must advertise no updates for the personal add-on');
}
if (originalId === personalId) throw new Error('Expected a standard upstream-identity XPI');

manifest.name = 'OpenReader (Personal)';
manifest.applications.zotero.id = personalId;
// Zotero 10 requires update_url at install time. Keep it valid but point it
// at our dedicated empty update manifest, not the upstream release channel.
manifest.applications.zotero.update_url = personalUpdateUrl;
zip.updateFile('manifest.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n', 'utf8'));
zip.writeZip(personal);

// Verify the archive on disk and that the normal build was not repackaged.
const installed = JSON.parse(new AdmZip(personal).getEntry('manifest.json').getData().toString('utf8'));
const original = JSON.parse(new AdmZip(readFileSync(standard)).getEntry('manifest.json').getData().toString('utf8'));
if (installed.applications.zotero.id !== personalId
    || installed.applications.zotero.update_url !== personalUpdateUrl
    || installed.applications.zotero.strict_max_version !== original.applications.zotero.strict_max_version
    || original.applications.zotero.id !== originalId
    || original.applications.zotero.update_url === personalUpdateUrl) {
  throw new Error('Personal XPI identity validation failed');
}
console.log('built build/Zotero-OpenReader-Personal.xpi');
console.log('Disable the official OpenReader before installing or enabling the personal edition. Enable only one edition at a time.');
