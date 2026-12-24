#!/usr/bin/env bash
# Prepares a git worktree: its own node_modules, the Rust target shared with the main
# checkout, and the .env files. Safe to run again: it keeps what is already there.
# In the main checkout it only creates the missing .env files from the examples.
set -euo pipefail

info() { printf '\033[34m[info]\033[0m %s\n' "$*"; }
warn() { printf '\033[33m[warn]\033[0m %s\n' "$*"; }

WORKTREE=$(git rev-parse --show-toplevel)
MAIN=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
cd "$WORKTREE"

copy_env() {
	local app env
	for app in server web native; do
		env="apps/$app/.env"
		if [ -f "$env" ]; then
			info "$env exists, kept"
		elif [ -f "$MAIN/$env" ]; then
			cp "$MAIN/$env" "$env"
			info "$env copied from the main checkout"
		else
			cp "$env.example" "$env"
			info "$env created from $env.example"
		fi
	done
}

if [ "$WORKTREE" -ef "$MAIN" ]; then
	info "Main checkout: only the .env files are set up here"
	copy_env
	exit 0
fi

# A node_modules linked to the main checkout would resolve @atomic/core to the main
# checkout's source, so the worktree would build and test the wrong code.
if [ -L node_modules ]; then
	rm node_modules
	info "Removed the node_modules symlink"
fi
command -v bun >/dev/null 2>&1 || {
	warn "bun is not installed: https://bun.sh"
	exit 1
}
bun install --frozen-lockfile

target=apps/web/src-tauri/target
if [ -d "$target" ] && [ ! -L "$target" ]; then
	warn "$target is a real folder, kept. Delete it and run this again to share the main checkout's"
else
	mkdir -p "$MAIN/$target"
	ln -sfn "$MAIN/$target" "$target"
	info "$target is shared with the main checkout"
fi

copy_env
info "Ready: $WORKTREE"
