set -eu
mkdir /work
cd /work
tar -xf -
npm install --global pnpm@10
for package in "$@"; do
  if [[ "$package" == vlossom-docs ]]; then
    pnpm --dir packages/vlossom install --frozen-lockfile
    pnpm --dir packages/vlossom build-only
  fi
  cd "/work/packages/$package"
  pnpm install --frozen-lockfile
  pnpm test
  if [[ "$package" == vlossom || "$package" == vlossom-table-viewer ]]; then
    pnpm lint
    pnpm build
  elif [[ "$package" == vlossom-docs ]]; then
    pnpm build
  fi
  cd /work
done
