# Show the available commands.
default:
    @just --list

# Run the site locally.
dev:
    npm run dev

# Build the site into the `out` folder.
build:
    npm run build

# Build the site, then put it live on its own Firebase site, `b2g-web`.
# The site is named here on purpose: the project's main site serves
# infinotes.live, and this command must never publish there.
deploy: build
    firebase deploy --only hosting:b2g-web
