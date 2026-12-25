// Install tabs, distro commands, copy buttons and the screenshot lightbox.
(() => {
  'use strict';

  const selectInGroup = (buttons, chosen) => {
    buttons.forEach((b) => {
      const on = b === chosen;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
  };

  const osTabs = document.querySelectorAll('.os-tab[data-os]');
  const osPanels = document.querySelectorAll('.os-panel[data-os-panel]');
  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      selectInGroup(osTabs, tab);
      osPanels.forEach((panel) => {
        const on = panel.dataset.osPanel === tab.dataset.os;
        panel.classList.toggle('on', on);
        panel.hidden = !on;
      });
    });
  });

  const distroCommands = {
    arch: {
      label: tr('1. Arch Linux dependencies (Rust 1.88+)'),
      cmd: 'sudo pacman -S --needed base-devel git rustup libxkbcommon mesa wayland libx11\nrustup default stable',
    },
    debian: {
      label: tr('1. Debian / Ubuntu / Linux Mint dependencies'),
      cmd: 'sudo apt install build-essential git curl pkg-config libxkbcommon-dev libgl1-mesa-dev libwayland-dev libx11-dev\ncurl --proto \'=https\' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y\n. "$HOME/.cargo/env"',
    },
    fedora: {
      label: tr('1. Fedora dependencies'),
      cmd: 'sudo dnf install gcc gcc-c++ make git curl pkgconf-pkg-config libxkbcommon-devel mesa-libGL-devel mesa-libEGL-devel wayland-devel libX11-devel\ncurl --proto \'=https\' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y\n. "$HOME/.cargo/env"',
    },
    opensuse: {
      label: tr('1. openSUSE dependencies'),
      cmd: 'sudo zypper install gcc gcc-c++ make git curl pkg-config libxkbcommon-devel Mesa-libGL-devel Mesa-libEGL-devel wayland-devel libX11-devel\ncurl --proto \'=https\' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y\n. "$HOME/.cargo/env"',
    },
    gentoo: {
      label: tr('1. Gentoo dependencies'),
      cmd: 'sudo emerge --ask --noreplace dev-vcs/git net-misc/curl x11-libs/libxkbcommon media-libs/mesa dev-libs/wayland x11-libs/libX11\ncurl --proto \'=https\' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y\n. "$HOME/.cargo/env"',
    },
    void: {
      label: tr('1. Void Linux dependencies'),
      cmd: 'sudo xbps-install -S base-devel git curl pkg-config libxkbcommon-devel MesaLib-devel wayland-devel libX11-devel\ncurl --proto \'=https\' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y\n. "$HOME/.cargo/env"',
    },
  };

  const distroChips = document.querySelectorAll('.chip[data-distro]');
  const distroCode = document.getElementById('distroCode');
  const distroLabel = document.getElementById('distroCmdLabel');
  distroChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const info = distroCommands[chip.dataset.distro];
      if (!info) return;
      selectInGroup(distroChips, chip);
      distroLabel.textContent = info.label;
      distroCode.textContent = info.cmd;
    });
  });

  document.querySelectorAll('.copy[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const source = document.getElementById(btn.dataset.copyTarget);
      if (!source) return;
      try {
        await navigator.clipboard.writeText(source.textContent || '');
        btn.textContent = tr('Copied');
      } catch (err) {
        console.warn('Clipboard write failed:', err);
        btn.textContent = tr('Select & copy');
      }
      setTimeout(() => {
        btn.textContent = tr('Copy');
      }, 1500);
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  let returnFocus = null;

  const closeLightbox = () => {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    returnFocus?.focus();
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((shot) => {
    shot.querySelector('.shot-btn')?.addEventListener('click', (e) => {
      returnFocus = e.currentTarget;
      lightboxImg.src = shot.dataset.lightboxSrc;
      lightboxImg.alt = shot.querySelector('img')?.alt || '';
      lightboxCaption.textContent = shot.dataset.lightboxCaption || '';
      lightbox.hidden = false;
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
})();
