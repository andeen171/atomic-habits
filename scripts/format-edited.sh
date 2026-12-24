#!/usr/bin/env bash
# PostToolUse hook for Claude Code and Codex: formats the files an edit touched.
# Reads the hook JSON on stdin. Claude Code sends `tool_input.file_path`; Codex sends the
# whole patch in `tool_input.command`. It always exits 0: formatting never fails an edit.

command -v jq >/dev/null 2>&1 || exit 0
payload=$(cat)
cwd=$(jq -r '.cwd // empty' <<<"$payload" 2>/dev/null)
repo=$(git -C "$(dirname "$0")" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) || exit 0

jq -r '.tool_input
	| (.file_path // empty),
	  (.command // empty | split("\n")[]
	    | capture("^\\*\\*\\* (Add File|Update File|Move to): (?<path>.+?)\\s*$").path)' \
	<<<"$payload" 2>/dev/null | while IFS= read -r file; do
	[[ "$file" = /* ]] || file="${cwd:-$PWD}/$file"
	[ -f "$file" ] || continue
	dir=$(dirname "$file")
	# Only this repo and its worktrees, each with its own Biome. `bunx` without an
	# install would download the latest major, which formats differently.
	[ "$(git -C "$dir" rev-parse --path-format=absolute --git-common-dir 2>/dev/null)" = "$repo" ] || continue
	root=$(git -C "$dir" rev-parse --show-toplevel)
	[ -x "$root/node_modules/.bin/biome" ] || continue
	(cd "$root" && node_modules/.bin/biome format --write --no-errors-on-unmatched "$file") >/dev/null 2>&1
done
exit 0
