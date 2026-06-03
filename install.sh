#!/usr/bin/env bash
# Ship with AI — Quick Install
# Usage: curl -fsSL https://raw.githubusercontent.com/thebuilderlabs/ship-with-ai/main/install.sh | bash -s -- <stack> [tool]
#
# Examples:
#   curl -fsSL .../install.sh | bash -s -- nextjs
#   curl -fsSL .../install.sh | bash -s -- python cursor
#   curl -fsSL .../install.sh | bash -s -- react-native claude

set -euo pipefail

REPO="https://raw.githubusercontent.com/thebuilderlabs/ship-with-ai/main/rules"
STACKS=("nextjs-shadcn" "python-fastapi" "react-native")

stack="${1:-}"
tool="${2:-auto}"

usage() {
  echo "Usage: install.sh <stack> [tool]"
  echo ""
  echo "Stacks:  nextjs | python | react-native"
  echo "Tools:   cursor | claude | codex | all (default: auto-detect)"
  echo ""
  echo "Examples:"
  echo "  install.sh nextjs          # Auto-detect tool"
  echo "  install.sh python cursor   # Cursor rules only"
  echo "  install.sh react-native all # All formats"
  exit 1
}

# Normalize stack name
case "$stack" in
  nextjs|next|nextjs-shadcn) stack="nextjs-shadcn" ;;
  python|fastapi|python-fastapi) stack="python-fastapi" ;;
  react-native|expo|rn) stack="react-native" ;;
  *) usage ;;
esac

# Auto-detect tool
if [ "$tool" = "auto" ]; then
  if [ -d ".cursor" ] || command -v cursor &>/dev/null; then
    tool="cursor"
  elif [ -f "CLAUDE.md" ] || [ -f ".claude" ]; then
    tool="claude"
  elif [ -f "AGENTS.md" ]; then
    tool="codex"
  else
    tool="cursor"  # Default
  fi
  echo "Auto-detected tool: $tool"
fi

echo "Installing Ship with AI rules: $stack for $tool"
echo ""

RULES=(architecture components styling data testing errors security performance)
# Python has different rule names
if [ "$stack" = "python-fastapi" ]; then
  RULES=(architecture models schemas endpoints async testing errors security)
fi

install_cursor() {
  mkdir -p .cursor/rules
  for rule in "${RULES[@]}"; do
    echo "  Downloading $rule.mdc..."
    curl -fsSL "$REPO/$stack/.cursor/rules/$rule.mdc" -o ".cursor/rules/$rule.mdc"
  done
  echo "✓ Cursor rules installed to .cursor/rules/"
}

install_claude() {
  echo "  Downloading CLAUDE.md..."
  curl -fsSL "$REPO/$stack/CLAUDE.md" -o "CLAUDE.md"
  echo "✓ Claude Code rules installed to CLAUDE.md"
}

install_codex() {
  echo "  Downloading AGENTS.md..."
  curl -fsSL "$REPO/$stack/AGENTS.md" -o "AGENTS.md"
  echo "✓ Agent rules installed to AGENTS.md"
}

case "$tool" in
  cursor) install_cursor ;;
  claude) install_claude ;;
  codex|agents) install_codex ;;
  all)
    install_cursor
    install_claude
    install_codex
    ;;
  *) usage ;;
esac

echo ""
echo "Done! Rules installed for $stack."
echo ""
echo "Next steps:"
echo "  1. Open your project in your AI coding tool"
echo "  2. Start coding — the rules are automatically active"
echo "  3. Star the repo if it helps: https://github.com/thebuilderlabs/ship-with-ai"
echo ""
echo "Want the full methodology guide? https://ship-with-ai.netlify.app"
