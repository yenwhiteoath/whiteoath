---
title: NVim
subtitle: NVim text editor configuration
date: 2022-10-07
tags: ['computing']
toc: true
draft: false
---

![](/images/vim.jpg)
## Install
Requires Neovim 0.11 or newer for the LSP setup below. Distro packages often lag behind, so check `nvim --version` afterwards.

- **Windows:** `winget install Neovim.Neovim`
- **macOS:** `brew install neovim`
- **Linux:** download `nvim-linux-x86_64.tar.gz` from the [releases page](https://github.com/neovim/neovim/releases/latest), extract it (e.g. to `/opt`) and add its `bin/` to `$PATH`. Arch and Fedora packages are usually current.

Extra tools used by the config:
- [vim-plug](https://github.com/junegunn/vim-plug): follow the README's Neovim instructions
- `fzf` and `ripgrep` for fuzzy finding and grep (`winget install fzf BurntSushi.ripgrep.MSVC`, or your package manager)
- `tree-sitter` CLI and a C compiler for nvim-treesitter's parsers
- [Pyrefly](https://pyrefly.org/), the Python language server: `uv tool install pyrefly` (or `pip install pyrefly`)

## Setup
   1. Install Neovim and the tools above
   2. [See how to migrate from vim/use the config file](https://neovim.io/doc/user/nvim.html#nvim-from-vim)
   3. Copy the config files below (on Windows, `init.vim` goes in `%LOCALAPPDATA%\nvim\` and `.vimrc` in `%USERPROFILE%\.vimrc`)
   4. Run `:PlugInstall`, then `:TSInstall python lua vim vimdoc markdown`
   5. [Learn how to use it efficiently](https://missing.csail.mit.edu/2020/editors/)

LSP keys (Neovim defaults): `K` hover, `grn` rename, `grr` references, `gra` code action, `gri` implementation, `[d` / `]d` previous/next diagnostic, `<C-x><C-o>` or the auto popup for completion.

## Config files
### ~/.config/nvim/init.vim
Neovim-only settings and plugins. Shared settings live in `~/.vimrc` so plain Vim still works.

    set runtimepath^=~/.vim runtimepath+=~/.vim/after
    let &packpath = &runtimepath
    if filereadable(expand('~/.vimrc'))
        source ~/.vimrc
    endif

    " Plugin Section
    call plug#begin("~/.vim/plugged")
        " colorschemes
        Plug 'navarasu/onedark.nvim'
        Plug 'catppuccin/nvim', {'as': 'catppuccin'}
        Plug 'folke/tokyonight.nvim'
        Plug 'rebelot/kanagawa.nvim'
        Plug 'rose-pine/neovim', {'as': 'rose-pine'}
        Plug 'ellisonleao/gruvbox.nvim'
        " plugins
        Plug 'nvim-lualine/lualine.nvim'
        Plug 'windwp/nvim-autopairs'
        Plug 'mg979/vim-visual-multi', {'branch': 'master'}
        Plug 'nvim-treesitter/nvim-treesitter', {'branch': 'main', 'do': ':TSUpdate'}
        Plug 'neovim/nvim-lspconfig'
        Plug 'ibhagwan/fzf-lua'
    call plug#end()

    " Config Section
    " Colorscheme: uncomment exactly one line
    " Variants: catppuccin-latte (light), -frappe, -macchiato, -mocha
    "           tokyonight-night, -storm, -moon, -day (light)
    "           kanagawa-wave, -dragon, -lotus (light)
    "           rose-pine-main, rose-pine-moon, rose-pine-dawn (light)
    colorscheme onedark
    " colorscheme catppuccin-mocha
    " colorscheme tokyonight-night
    " colorscheme kanagawa
    " colorscheme rose-pine
    " colorscheme gruvbox
    set undofile
    set completeopt=menuone,noselect,popup

    nnoremap <leader>ff <cmd>FzfLua files<cr>
    nnoremap <leader>fg <cmd>FzfLua live_grep<cr>
    nnoremap <leader>fb <cmd>FzfLua buffers<cr>

    lua << EOF
    require('lualine').setup()
    require('nvim-autopairs').setup()

    -- tree-sitter highlighting for every filetype that has a parser installed
    vim.api.nvim_create_autocmd('FileType', {
      callback = function(args) pcall(vim.treesitter.start, args.buf) end,
    })

    -- Python LSP (Pyrefly); add more servers to the list, e.g. 'clangd'
    vim.lsp.enable({ 'pyrefly' })

    -- built-in LSP completion popup
    vim.api.nvim_create_autocmd('LspAttach', {
      callback = function(args)
        local client = vim.lsp.get_client_by_id(args.data.client_id)
        if client and client:supports_method('textDocument/completion') then
          vim.lsp.completion.enable(true, client.id, args.buf, { autotrigger = true })
        end
      end,
    })
    EOF

### ~/.vimrc

    filetype plugin indent on
    syntax enable
    set autoindent
    set backspace=indent,eol,start
    set complete-=i

    set smarttab
    set tabstop=4
    set shiftwidth=4
    set expandtab
    set wrap

    set titlestring=%t
    set title

    set ttimeout
    set ttimeoutlen=100

    set incsearch
    set ignorecase
    set smartcase
    set number
    set laststatus=2
    set ruler
    set showcmd
    set wildmenu
    set showmatch

    set history=10000

    set scrolloff=8
    set sidescrolloff=5
    set splitright splitbelow
    set signcolumn=yes
    set display+=lastline

    set autoread

    if &encoding ==# 'latin1' && has('gui_running')
    set encoding=utf-8
    endif

    if &listchars ==# 'eol:$'
    set listchars=tab:>\ ,trail:-,extends:>,precedes:<,nbsp:+
    endif
    if has('path_extra')
    setglobal tags-=./tags tags^=./tags;
    endif
    inoremap <C-U> <C-G>u<C-U>
    set mouse=a
    command! Wq wq
    command! WQ wq
    command! W w
    command! Q q
    nnoremap Q <nop>
    if !has('nvim')
        set pastetoggle=<F2>
    endif
    set clipboard=unnamedplus
