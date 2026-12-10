# ADR-002: Autentikasi Stateless dengan JWT Bearer

| | |
|---|---|
| Status | Accepted |
| Tanggal | 2026-12-10 |
| Owner | Fazril (P1) |

## Konteks

Aplikasi memisahkan frontend SPA (React) dan backend REST API (Express) dengan dua role (`ADMIN` dan `USER`). Penilai mensyaratkan bukti bahwa user biasa tidak bisa memanggil endpoint admin dan sistem dapat dikembangkan ke skala lebih besar (100x pengguna).

## Keputusan

Autentikasi menggunakan JSON Web Token (JWT) melalui header `Authorization: Bearer <token>` dengan `jsonwebtoken`, verifikasi password memakai `bcryptjs`, serta pemisahan akses role berbasis prefix route (`/api/me/*` khusus `USER`, `/api/admin/*` khusus `ADMIN`). Identitas dan role selalu dibaca dari token terverifikasi pada middleware backend.

## Alasan

- **Backend stateless:** Server API tidak perlu menyimpan state sesi di memori lokal atau database sesi, sehingga siap dijalankan dengan banyak instance di belakang load balancer saat penskalaan 100x.
- **Pemisahan aplikasi FE dan BE:** Token Bearer bekerja konsisten baik saat frontend berjalan lewat Vite dev server, Nginx container, maupun klien uji seperti Swagger UI, Postman, dan skrip `curl`.
- **Otorisasi tegas per prefix:** Satu endpoint terikat pada satu role dan satu perilaku, sehingga aturan akses mudah diaudit dan diuji (`T-08`, `T-09`).

## Alternatif yang Ditolak

- **Session berbasis memori server:** Tidak dapat dipakai jika backend di-scale menjadi lebih dari satu instance tanpa store sesi tambahan.
- **Cookie `HttpOnly`:** Lebih aman dari XSS, tetapi menambah kompleksitas konfigurasi CORS, `SameSite`, dan proteksi CSRF untuk lingkungan development terpisah (`localhost:5173` ke `localhost:8080`) dalam tenggat waktu sprint.

## Konsekuensi

- Token disimpan di `localStorage` pada browser agar sesi tetap bertahan setelah refresh halaman. Keterbatasan risiko XSS dan belum adanya mekanisme refresh token atau pencabutan token di sisi server dicatat secara eksplisit di bagian keterbatasan pada dokumen arsitektur (dan disiapkan solusinya pada rencana skala 100x).
