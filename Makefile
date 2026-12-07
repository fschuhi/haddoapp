# haddoapp - Makefile
# Book browser for the iPhone (React + Vite). It reads the books from haddolib's server, or from a books.json
# that haddolib writes into public/ (make export-books there), and writes back only tags.
# Wraps npm commands for JavaScript.

# --- Node.js Variables ---
NODE_MODULES = node_modules
SETUP_STAMP = $(NODE_MODULES)/.setup_stamp

# --- Python (only for the filesdump tool; the system Python, no venv) ---
PYTHON ?= python3

# --- Data Variables ---
# BOOKS:  the extract the app loads, written by haddolib. Private: in .gitignore.
# NAS_APP: the app folder on the NAS, as the Mac sees it while the shared
#         folder docker is open in the Finder. make deploy copies into it.
# Override any of them on the command line, e.g.  make deploy NAS_APP=/Volumes/other/haddoapp
BOOKS ?= public/books.json
NAS_APP ?= /Volumes/docker/haddoapp

# --- Tree (folders not shown in the project tree) ---
TREE_IGNORE = node_modules|dist|build|.git|.idea|.vscode|.venv|__pycache__|.pytest_cache|tmp|data

# --- Phony targets ---
.PHONY: all setup
.PHONY: dev build
.PHONY: test test-js test-watch
.PHONY: deploy
.PHONY: patch commit-hash
.PHONY: showtree gentree filesdump filesdump-detailed
.PHONY: clean help

# Default target
all: setup

# --- Node.js Setup ---
$(SETUP_STAMP): package.json
	@echo "--- Installing npm dependencies ---"
	npm install
	@echo "--- Node.js setup complete ---"
	@touch $(SETUP_STAMP)

setup: $(SETUP_STAMP) ## Install npm dependencies

# --- Development ---
dev: $(SETUP_STAMP) ## Start the development server (Vite)
	npm run dev

build: $(SETUP_STAMP) ## Build for production into dist/
	npm run build

# --- Testing ---
# JavaScript tests (Vitest) live next to the code as *.test.js(x).
test: test-js ## Run all tests once

test-js: $(SETUP_STAMP) ## Run the JavaScript tests once (Vitest)
	npm run test:run -- --passWithNoTests

test-watch: $(SETUP_STAMP) ## Run the JavaScript tests in watch mode
	npm run test

# --- Deploy ---
# Copies the app (dist/) and books.json into the app folder on the NAS. rsync
# copies only what changed, so running it again after a lost connection is safe.
# Nothing on the NAS is deleted: after a code change, the old .js and .css files
# stay in assets/, unused, because index.html only names the new ones.
deploy: build ## Build, then copy the app and books.json to the NAS (NAS_APP=...)
	@test -d "$(NAS_APP)" || { echo "NAS not connected: open docker in the Finder ($(NAS_APP) not found)"; exit 1; }
	@test -f "$(BOOKS)" || { echo "No $(BOOKS) - run make export-books in haddolib first"; exit 1; }
	@echo "--- Copying dist/ and $(BOOKS) -> $(NAS_APP) ---"
	rsync -rt dist/ "$(NAS_APP)/"
	rsync -rt "$(BOOKS)" "$(NAS_APP)/books.json"
	@echo "--- Checking that every file arrived unchanged ---"
	@cd dist && for file in $$(find . -type f); do \
		cmp -s "$$file" "$(NAS_APP)/$$file" || { echo "Not arrived: $$file - run make deploy again"; exit 1; }; \
	done
	@cmp -s "$(BOOKS)" "$(NAS_APP)/books.json" || { echo "Not arrived: books.json - run make deploy again"; exit 1; }
	@echo "Deployed to $(NAS_APP)"

# --- Collaboration ---
patch: ## Apply all *.patch files in the repo root, then move them to tmp/applied-patches/
	@ls *.patch >/dev/null 2>&1 || { echo "No *.patch files in the repo root"; exit 1; }
	git apply --check *.patch
	git apply *.patch
	@mkdir -p tmp/applied-patches
	mv *.patch tmp/applied-patches/

commit-hash: ## Copy the current commit hash to the clipboard, for the start of a session
	@printf 'Commit hash: `%s`' "$$(git rev-parse --short HEAD)" | pbcopy
	@echo "Commit hash copied to clipboard"

# --- Project Documentation ---
showtree: ## Display the project structure
	@tree --dirsfirst -I "$(TREE_IGNORE)" -L 3

gentree: ## Save the project structure to tmp/project_tree.txt
	@mkdir -p tmp
	@tree --dirsfirst -I "$(TREE_IGNORE)" > tmp/project_tree.txt
	@echo "Project tree saved to tmp/project_tree.txt"

filesdump: gentree ## Create a context dump for LLMs from manifest.lst
	@test -f manifest.lst || { echo "Error: manifest.lst not found"; exit 1; }
	$(PYTHON) tools/concat_files.py manifest.lst > tmp/filesdump.txt
	@echo "Filesdump created at tmp/filesdump.txt"

filesdump-detailed: gentree ## Create a context dump for LLMs, with per-file size details
	@test -f manifest.lst || { echo "Error: manifest.lst not found"; exit 1; }
	$(PYTHON) tools/concat_files.py --detailed --sort manifest.lst > tmp/filesdump.txt
	@echo "Filesdump created at tmp/filesdump.txt"

# --- Cleanup ---
# Leaves data/ (the database copy that haddolib reads) alone; removes books.json,
# which `make export-books` in haddolib recreates.
clean: ## Remove node_modules, build artifacts, caches, tmp/ and books.json
	rm -rf $(NODE_MODULES)
	rm -rf dist build tmp .pytest_cache
	rm -f $(BOOKS)
	find . -name "__pycache__" -type d -prune -exec rm -rf {} + 2>/dev/null || true
	@echo "Cleaned all build artifacts and dependencies"

# --- Help ---
help: ## Show this help message
	@echo "haddoapp - Available targets:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "Common workflows:"
	@echo "  make commit-hash       - Start of a session: commit hash to the clipboard"
	@echo "  make dev               - Start the app on the Mac"
	@echo "  make deploy            - Build, then copy the app and books.json to the NAS"
	@echo "  make test              - Run all tests once"
	@echo "  make patch             - Apply the patches from a session"
	@echo "  (books.json comes from haddolib: make export-books there)"
