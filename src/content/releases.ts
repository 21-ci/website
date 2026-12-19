/**
 * Raw data for the download page. Source: GitHub release API for 21-ci/runtime
 * (`gh release view v0.1.1 -R 21-ci/runtime --json assets,publishedAt,url,tagName`),
 * retrieved 2026-12-19. Names, sizes and sha256 digests are copied from the API
 * response unchanged. `os`, `arch`, `libc` and `kind` are parsed from the file
 * names only; null means the name does not state that dimension.
 */

export type AssetKind = "tarball" | "sbom" | "rpm" | "deb" | "apk" | "installer" | "checksums" | "signature";
export type AssetProduct = "rt" | "21ci";
export type AssetOs = "linux" | "macos";
export type AssetArch = "x86_64" | "aarch64";
export type AssetLibc = "gnu" | "musl";

export interface ReleaseAsset {
  name: string;
  /** rt = node binary and packages, 21ci = CLI; null = not tied to one product. */
  product: AssetProduct | null;
  kind: AssetKind;
  os: AssetOs | null;
  arch: AssetArch | null;
  libc: AssetLibc | null;
  sizeBytes: number;
  sha256: string;
}

export const RELEASES_REPO = "21-ci/runtime";
export const RELEASE = {
  tag: "v0.1.1",
  publishedAt: "2026-10-24T14:23:38Z",
  url: "https://github.com/21-ci/runtime/releases/tag/v0.1.1",
  prerelease: false,
  retrieved: "2026-12-19",
  /** `gh release list` showed this as the only non-draft release. */
  releaseCount: 1,
} as const;

export const assetUrl = (name: string) =>
  `https://github.com/${RELEASES_REPO}/releases/download/${RELEASE.tag}/${name}`;

export const releaseAssets: ReleaseAsset[] = [
  { name: "21ci-0.1.1-1.aarch64.rpm", product: "21ci", kind: "rpm", os: "linux", arch: "aarch64", libc: null, sizeBytes: 2486338, sha256: "69ae35db2db4c653d470cba09e763a52dec95aa88f55507bc06aacc24a61e474" },
  { name: "21ci-0.1.1-1.x86_64.rpm", product: "21ci", kind: "rpm", os: "linux", arch: "x86_64", libc: null, sizeBytes: 2615854, sha256: "d71b6ac271c6b4286057272d3daeebf8563f4dacec2220001d5b3460012e95c5" },
  { name: "21ci-0.1.1-aarch64-apple-darwin.spdx.json", product: "21ci", kind: "sbom", os: "macos", arch: "aarch64", libc: null, sizeBytes: 306469, sha256: "0b6a3b31050ceb61b928c2d1563d3843c2274b75e5d04ec9736d53eaa3bbf41f" },
  { name: "21ci-0.1.1-aarch64-apple-darwin.tar.gz", product: "21ci", kind: "tarball", os: "macos", arch: "aarch64", libc: null, sizeBytes: 2280971, sha256: "dcc5a20d89937e4c52beec2d1ed650b4fcd51911b342840659e3b76f926e5281" },
  { name: "21ci-0.1.1-aarch64-unknown-linux-gnu.spdx.json", product: "21ci", kind: "sbom", os: "linux", arch: "aarch64", libc: "gnu", sizeBytes: 303772, sha256: "d136dcac63f848232091d6e01f89edc305f4499ee6ea61bef29ad4bfe4425085" },
  { name: "21ci-0.1.1-aarch64-unknown-linux-gnu.tar.gz", product: "21ci", kind: "tarball", os: "linux", arch: "aarch64", libc: "gnu", sizeBytes: 2344312, sha256: "0822cfe2b216431e4a1d7b8d35ee6b43b252bdd97208888333ed934d853f640a" },
  { name: "21ci-0.1.1-aarch64-unknown-linux-musl.spdx.json", product: "21ci", kind: "sbom", os: "linux", arch: "aarch64", libc: "musl", sizeBytes: 304062, sha256: "8cab1cb7d690a1a415edf84f6b661964a58c3c52bcf4aa8d0878b189c7f88ae7" },
  { name: "21ci-0.1.1-aarch64-unknown-linux-musl.tar.gz", product: "21ci", kind: "tarball", os: "linux", arch: "aarch64", libc: "musl", sizeBytes: 2392571, sha256: "d7bb07d4797e68e4b4a6432061f2246f67a62e1ab24e0c2b05fe7c5b25e434be" },
  { name: "21ci-0.1.1-x86_64-apple-darwin.spdx.json", product: "21ci", kind: "sbom", os: "macos", arch: "x86_64", libc: null, sizeBytes: 307319, sha256: "c7288dfcf4d0c1d25861244230bb94e6386b7d34553211ab28764883422fb8b6" },
  { name: "21ci-0.1.1-x86_64-apple-darwin.tar.gz", product: "21ci", kind: "tarball", os: "macos", arch: "x86_64", libc: null, sizeBytes: 2419613, sha256: "badb565598bb21a40ab30a7fd6319cda0d7ecc20b958498f498800f9d9cc4bf3" },
  { name: "21ci-0.1.1-x86_64-unknown-linux-gnu.spdx.json", product: "21ci", kind: "sbom", os: "linux", arch: "x86_64", libc: "gnu", sizeBytes: 304747, sha256: "bc00ab602e085187b92c60e6e468caed3a2493553ef163d38be8f5951cc8e508" },
  { name: "21ci-0.1.1-x86_64-unknown-linux-gnu.tar.gz", product: "21ci", kind: "tarball", os: "linux", arch: "x86_64", libc: "gnu", sizeBytes: 2470854, sha256: "57434bba8c38d3df154fe43528ed5a68fdc79e656a299d4c0b46d906af2d77c5" },
  { name: "21ci-0.1.1-x86_64-unknown-linux-musl.spdx.json", product: "21ci", kind: "sbom", os: "linux", arch: "x86_64", libc: "musl", sizeBytes: 305039, sha256: "41cc9232594afe1598a96711b3fd753abf2c90c380743711dd92c11929605223" },
  { name: "21ci-0.1.1-x86_64-unknown-linux-musl.tar.gz", product: "21ci", kind: "tarball", os: "linux", arch: "x86_64", libc: "musl", sizeBytes: 2555027, sha256: "d1b3d10e817de08173ffc37928ed1b55fc8570a7c4de8b0f7dd15866027ff7e7" },
  { name: "21ci_0.1.1_aarch64.apk", product: "21ci", kind: "apk", os: "linux", arch: "aarch64", libc: null, sizeBytes: 2590556, sha256: "f4a40290ce63240a6bf75ee072022b78f24b8ada4f9cc78aa89d7db9fc775c0c" },
  { name: "21ci_0.1.1_amd64.deb", product: "21ci", kind: "deb", os: "linux", arch: "x86_64", libc: null, sizeBytes: 2531002, sha256: "acf27619feb4671182e088afa82eb9cddbd2e7216413478b82137a9f7c0cc340" },
  { name: "21ci_0.1.1_arm64.deb", product: "21ci", kind: "deb", os: "linux", arch: "aarch64", libc: null, sizeBytes: 2429214, sha256: "5cfda0804a38ee42219bcb4533bc3ff60979ba9de89a5cf30714efe5cb7594ef" },
  { name: "21ci_0.1.1_x86_64.apk", product: "21ci", kind: "apk", os: "linux", arch: "x86_64", libc: null, sizeBytes: 2757673, sha256: "9592e7fcc55a336704e204da75896221de59e2dcedc6060100305d09f58ecd70" },
  { name: "install.sh", product: null, kind: "installer", os: null, arch: null, libc: null, sizeBytes: 8200, sha256: "415048cb1c11a570870522b7b4ed38cbcfac30eaef4b531f135315fd5efe12ec" },
  { name: "rt-0.1.1-1.aarch64.rpm", product: "rt", kind: "rpm", os: "linux", arch: "aarch64", libc: null, sizeBytes: 38513577, sha256: "8213a0e035dc2cbd783e5bb97ad72686d969cd3b93d8e32585ef49a9894b5365" },
  { name: "rt-0.1.1-1.x86_64.rpm", product: "rt", kind: "rpm", os: "linux", arch: "x86_64", libc: null, sizeBytes: 41022033, sha256: "2a199fd6ff64997a267cdfd4f388bfc0f93405b1fd38ca7a12e9613acf56c155" },
  { name: "rt-0.1.1-aarch64-apple-darwin.spdx.json", product: "rt", kind: "sbom", os: "macos", arch: "aarch64", libc: null, sizeBytes: 1423133, sha256: "abc90e6b7e0fd22f0c12dc203bcd94b8f27b2481be14f653e10af02d50e2bacf" },
  { name: "rt-0.1.1-aarch64-apple-darwin.tar.gz", product: "rt", kind: "tarball", os: "macos", arch: "aarch64", libc: null, sizeBytes: 38546280, sha256: "4fe4730274885765eca23faa50d1285b447d23465239dc94f7bb1719c94e2261" },
  { name: "rt-0.1.1-aarch64-unknown-linux-gnu.spdx.json", product: "rt", kind: "sbom", os: "linux", arch: "aarch64", libc: "gnu", sizeBytes: 1426466, sha256: "4fe3e39a688219b9179040db8111ec925333856101ce2c252617510d8b791e16" },
  { name: "rt-0.1.1-aarch64-unknown-linux-gnu.tar.gz", product: "rt", kind: "tarball", os: "linux", arch: "aarch64", libc: "gnu", sizeBytes: 40078023, sha256: "a37008c25605286b952e2a5c0e7d4430b2a499f2c2000b715edbb367f95a4375" },
  { name: "rt-0.1.1-x86_64-apple-darwin.spdx.json", product: "rt", kind: "sbom", os: "macos", arch: "x86_64", libc: null, sizeBytes: 1428842, sha256: "e5f9c13e03d94955c53503aa75e2d6f8b260fe52bf4bac1e0aac9844c7ddc951" },
  { name: "rt-0.1.1-x86_64-apple-darwin.tar.gz", product: "rt", kind: "tarball", os: "macos", arch: "x86_64", libc: null, sizeBytes: 41684428, sha256: "7fbdc705ce323232a3cfde05f32ed030c75fd85de46d3101c9b7574bff329d84" },
  { name: "rt-0.1.1-x86_64-unknown-linux-gnu.spdx.json", product: "rt", kind: "sbom", os: "linux", arch: "x86_64", libc: "gnu", sizeBytes: 1432226, sha256: "3930c10b459231291987d4997074939839353fe6ae7a9039ab4b8990750d7551" },
  { name: "rt-0.1.1-x86_64-unknown-linux-gnu.tar.gz", product: "rt", kind: "tarball", os: "linux", arch: "x86_64", libc: "gnu", sizeBytes: 43035152, sha256: "d688db474959907e80ab3d63575c5a2f8be9882cc99f2f38f34271abfcc65531" },
  { name: "rt_0.1.1_amd64.deb", product: "rt", kind: "deb", os: "linux", arch: "x86_64", libc: null, sizeBytes: 38698010, sha256: "5efb502137fbf693b5e981aedb590c5fe0a1e1a162d7277c2bdc418d5bc0ba10" },
  { name: "rt_0.1.1_arm64.deb", product: "rt", kind: "deb", os: "linux", arch: "aarch64", libc: null, sizeBytes: 36533400, sha256: "f691f71d4cc4b8c8b618e422034cf683a5ffa6cee124541727fa7ee741e5599c" },
  { name: "runtime-0.1.1-source.spdx.json", product: null, kind: "sbom", os: null, arch: null, libc: null, sizeBytes: 2894639, sha256: "d50c40709214dd75088b9c8d017ad66efaae699ecc8e74ec0fbc99b171ced6df" },
  { name: "SHA256SUMS", product: null, kind: "checksums", os: null, arch: null, libc: null, sizeBytes: 3221, sha256: "c0758bc73b989020fd892789c1349dc289e99f8934338fd644f2fd036994bc0f" },
  { name: "SHA256SUMS.sigstore.json", product: null, kind: "signature", os: null, arch: null, libc: null, sizeBytes: 10011, sha256: "72d2629cab63cde470f5086e4aabb241bece2e832e7ea5349475c67844206666" },
];
