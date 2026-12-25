/**
 * Turns a tester's report into the `modality_proof` record described under
 * "Evidence by output" in orgx-quality-bar. The record says what was observed on
 * one revision. It never says more than the report: a fault makes it `failed`,
 * and the first setting that breaks the piece is written into the description.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

export function proofOf(report, { kind, version = 1, url = null, target = null, now = new Date() }) {
  const faults = report.findings.filter((f) => f.severity !== 'minor');
  const breaks = (report.limits ?? []).filter((l) => l.breaksAt !== null && l.breaksAt !== undefined);
  const file = target && existsSync(target) ? `sha256:${createHash('sha256').update(readFileSync(target)).digest('hex')}` : null;
  const said = [
    `${report.held.length} checks held, ${faults.length} to fix, ${report.notChecked.length} not checked.`,
    ...faults.slice(0, 3).map((f) => `${f.check}: ${f.seen}`),
    ...breaks.map((l) => `Breaks when ${l.name} is ${l.breaksAt}.`),
    `Not checked: ${report.notChecked.map((n) => n.check).join(', ')}.`,
  ].join(' ');
  return {
    modality_proof: {
      kind,
      status: faults.length ? 'failed' : 'passed',
      artifact_version: version,
      checked_at: now.toISOString(),
      evidence_refs: [{ ...(url ? { url } : {}), ...(file ? { hash: file } : {}), description: said.slice(0, 900) }],
    },
  };
}
