---
title: RISC-V development
date: 2024-09-09
tags: ['computing']
toc: true
draft: false
---

This will build the RISC-V toolchain under `/opt/riscv` (we create and chown it up front so the build itself doesn't run as root). You can use a different directory. The RISC-V GCC toolchain can also be installed prebuilt from most Linux package managers.

## Installation
### RISC-V GCC

```
sudo apt-get install autoconf automake autotools-dev curl python3 libmpc-dev libmpfr-dev libgmp-dev gawk build-essential bison flex texinfo gperf libtool patchutils bc zlib1g-dev libexpat-dev
sudo mkdir -p /opt/riscv && sudo chown -R "$USER:$USER" /opt/riscv
git clone https://github.com/riscv-collab/riscv-gnu-toolchain.git
cd riscv-gnu-toolchain
./configure --prefix=/opt/riscv --with-arch=rv64gc --with-abi=lp64d
make -j$(nproc)
```

then add `/opt/riscv/bin` to `$PATH` and reload your shell (e.g. `source ~/.bashrc`) — `pk` requires a RISC-V compiler.

### pk
```
cd ..
git clone https://github.com/riscv-software-src/riscv-pk.git
cd riscv-pk
mkdir build
cd build
../configure --prefix=/opt/riscv --host=riscv64-unknown-elf
make -j$(nproc)
make install
```

### Spike
```
cd ..
sudo apt-get install device-tree-compiler
git clone https://github.com/riscv-software-src/riscv-isa-sim
cd riscv-isa-sim
mkdir build
cd build
../configure --prefix=/opt/riscv
make -j$(nproc)
make install
```

## Usage
Create a sample `test.c` file.
Then:
```
riscv64-unknown-elf-gcc test.c
spike --isa=RV64GC pk a.out
```
This will cross-compile the file for RISC-V, specifically for the `RV64GC` ISA (the RV64I base plus the M, A, F, D, C, Zicsr, and Zifencei extensions, or whatever `-march` is passed to GCC), and simulate its execution in the `Spike` RISC-V ISA simulator. `pk` is a proxy kernel that intercepts syscalls in what's otherwise bare-metal code.