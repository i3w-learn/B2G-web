# Show the available commands.
default:
    @just --list

# Run the site locally.
dev:
    npm run dev

# Build the site into the `out` folder.
build:
    npm run build

# Build the site, then put it live on Firebase Hosting.
deploy: build
    firebase deploy --only hosting
