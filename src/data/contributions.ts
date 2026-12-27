export const contributions = [
  { repo: 'Noble-Lab/casanovo', number: 651, title: 'Vectorize beam scoring and defer CPU transfers' },
  { repo: 'Noble-Lab/casanovo', number: 582, title: 'Preserve MGF scan identifiers in mzTab output' },
  { repo: 'open-edge-platform/geti', number: 4321, title: 'Integrate MobileNetV4 for multiclass classification' }
].map(pr => ({
  ...pr,
  url: `https://github.com/${pr.repo}/pull/${pr.number}`,
  status: 'Merged',
  checked: '2026-12-27'
}));
