# oc-plugin-cache-stats

OpenCode TUI plugin that displays LLM cache hit statistics in the sidebar.

## Install

In OpenCode, press `Ctrl+P` to open the command palette, then:

1. Select "Install plugin"
2. Enter `oc-plugin-cache-stats`

## Usage

The plugin automatically displays cache statistics in the session sidebar:

- **Hit/Miss** - whether the last message used cached tokens
- **Percentage** - cache hit rate for the last message
- **Session stats** - cumulative cache statistics for the current session
