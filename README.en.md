# 🌍 Travel Footprints Map

[中文说明](./README.md) | English

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

A multi-user travel footprint service built with **Vue 3 + Go + SQLite**, using **AMap (高德地图)** for map rendering. Record the places you have visited, relive your trips through photo carousels, and share the same map with friends via links.

This repository is a fork of [regenm/vueTravelFootprints](https://github.com/regenm/vueTravelFootprints), focused on family travel records. The Chinese [README.md](./README.md) documents every feature in detail.

---

## ✨ Features

- 🔐 Login required; self-registration is disabled, accounts are created by the administrator
- 👤 Profile avatar and nickname, shown on the map and share pages
- 📍 Add a footprint by searching for a place or clicking on the map
- 🗂️ Categories, dates, travel notes, and multi-image uploads
- 🖼️ Photo carousel with full-screen preview
- 🕒 Timeline sidebar with search and category filters
- 🔗 Shared maps: all or selected footprints, public links or invite-only
- 🤝 Invite friends by username to view or co-edit the same map
- 🌐 Public share pages can be viewed without logging in

Additional features in this fork:

- WGS-84 coordinate storage with on-the-fly GCJ-02 conversion for AMap
- Automatic province/city/district lookup and visited-district highlighting
- Trips, extended statistics (provinces / cities / trips)
- Satellite layer toggle and one-click admin backup export

---

## 📦 Project Structure

```
vueTravelFootprints/
├── src/                  # Vue 3 frontend
├── backend-go/           # Go backend (net/http + SQLite)
├── assets/readmeImages/  # README screenshots
├── deploy/               # Production deployment files
├── index.html
└── package.json
```

---

## 🚀 Quick Start

### 1️⃣ Environment variables

Copy `.env.eg` to `.env` and fill in your AMap keys:

```bash
VITE_AMAP_KEY=your_amap_key
VITE_AMAP_SECURITY_CODE=your_amap_security_code
VITE_API_BASE_URL=http://localhost:5000
AMAP_KEY=your_amap_web_service_key
ADMIN_USERNAME=admin
ADMIN_PASSWORD=
JWT_SECRET=change-me-in-production
```

### 2️⃣ Run the backend

```bash
cd backend-go
go run .
```

The backend runs at `http://localhost:5000` by default.

### 3️⃣ Run the frontend

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Production deployment is described in [deploy/README.md](./deploy/README.md).

---

## 📷 Screenshots

![image-20250830011233852](./assets/readmeImages/image-20250830011233852.png)

![image-20250830011259609](./assets/readmeImages/image-20250830011259609.png)

![image-20250830011310020](./assets/readmeImages/image-20250830011310020.png)

![image-20250830011331507](./assets/readmeImages/image-20250830011331507.png)

---

## 🚧 TODO

- [ ] **Read location embedded in photos**: extract GPS coordinates from uploaded photos' EXIF data and prefill the footprint location automatically
- [ ] **Add location info to existing photos**: support backfilling or editing location information for photos that have already been uploaded

---

## 📄 License

This project is licensed under the [GNU General Public License v3.0](./LICENSE).

Copyright (C) 2025 regenm
