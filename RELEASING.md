# Releasing

`packages/sapling` goes to npm as [`@mthd/sapling`](https://www.npmjs.com/package/@mthd/sapling). Inside this repository it is `@method/sapling`, a scope that belongs to someone else on npm, so `packages/sapling/pack.ts` gives it its public name.

You need an npm account that can publish to `@mthd`, with a security key. A published version can't be changed or reused, so fix a mistake with a new version.

## Prepare

1. If Sapling needs something new from Compose, wait for that version of `@mthd/compose` to be on npm. Then move the `compose` submodule to its commit, and raise the version under `COMPOSE` in `packages/sapling/pack.ts`.
2. On a new branch, set the version in `packages/sapling/package.json`.
3. Run `bun run ci`.
4. Merge the branch into `main`, and check out the merge.

## Pack and check

```bash
bun run pack
```

This writes the package to `dist/sapling`. Run `npm pack` there. Then try the result as a new user would: run its `cli.js` with a name to start a site, install the `.tgz` file in it, and run `npm run dev` and `npm run build`.

The README on npm changes only with a new version, so read it now. Its links have to be full addresses.

## Publish

Publish the `.tgz` file you tested:

```bash
npm publish mthd-sapling-<version>.tgz --access public
```

In a terminal, npm prints a link. Open it and approve with your security key within five minutes. If the link expires, npm answers with a 404 and nothing is published, so start again.

npm can take ten minutes to show a new version, and the download can come later than the version number. Don't publish again while you wait. Once the download works, check that it is the file you tested. Both lines have to be the same:

```bash
curl -sf "$(npm view @mthd/sapling@<version> dist.tarball)" | shasum -a 256
shasum -a 256 <file>.tgz
```

## Tag

Tag the commit the package was made from, once the download works and the commit is in `main`. Tags are signed, and the message is the release notes:

```bash
git tag -s v<version> <commit>
git tag -v v<version>
git push origin v<version>
```

Pushing the tag also publishes the docs again from the newest `main`, so that their footer shows the new version.

Write the notes for someone who uses the package:

- The first line is only the tag's name, such as `v0.1.0`.
- One sentence says what changed for them. If there is no reason to update, say so.
- A few bullets follow, each with a short lead and a number where there is one. Leave out work they can't see.
- If they have to change something, say what under `Upgrading`, with the old and new code.
- The last line is the name of the `.tgz` file and its SHA-256.
