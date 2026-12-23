# Pemetaan Rubrik Modul 6 — Push Notification (`jejakku`)

Dokumen ini memetakan seluruh rubrik penilaian Modul 6 ke struktur modular terbaru setelah refactoring `src/app/notifications.tsx` (1.077 baris $\rightarrow$ 156 baris) menjadi 5 modul kecil di `src/components/notifications/`.

## Ringkasan Proyek & Status Modul

| Item | Nilai / Status Terverifikasi |
| :--- | :--- |
| **Expo SDK (`expo`)** | `^58.0.0` |
| **React Native** | `0.88.1` |
| **React** | `19.3.0` |
| **Expo Router (`expo-router`)** | `~58.0.34` |
| **TypeScript** | `~6.0.3` (`strict: true`, 0 `any`) |
| **`expo-notifications`** | `~58.1.12` |
| **`expo-clipboard`** | `~58.0.4` |
| **`expo-device`** | `~58.0.5` |
| **`expo-constants`** | `~58.0.16` |
| **`expo-dev-client`** | **Belum terpasang** (sengaja tidak dipasang otomatis; untuk setup APK manual) |
| **Library Ikon Vektor** | `@expo/vector-icons` (`^15.0.2`, `Ionicons` — digunakan ulang dari proyek existing) |
| **Sistem Styling** | `StyleSheet` + `src/constants/colors.ts` + `src/components/notifications/notificationStyles.ts` |
| **`app.json`, `.gitignore`** | Ada (READ-ONLY, tidak diubah) |
| **`eas.json`, `google-services.json`** | Tidak ada di root proyek |

---

## Lokasi Cepat Fitur Demo (UI Bersih Tanpa Label Tugas)

* **Layar Utama Notifikasi (`src/app/notifications.tsx`):** Dibuka dari ikon lonceng di kanan atas Beranda (`src/app/index.tsx:L51`). Terdiri dari 3 tab: **`Masuk`**, **`Pengingat`**, **`Pengaturan`**.
* **Detail Teknis Lifecycle (`NotificationHistoryTab.tsx:L140–L168`):** Ketuk salah satu kartu di tab **`Masuk`** untuk membuka *accordion* **Detail Teknis** (menampilkan sumber `foreground` / `background` / `cold-start`, rute + status fallback, payload JSON mentah, dan tombol **Buka Halaman Tujuan**).
* **Alat Uji Pengembang (`PushSettingsTab.tsx:L173–L225`):** Tertutup secara default di bagian bawah tab **`Pengaturan`**. Ketuk **Alat Uji Pengembang** untuk menampilkan `EXPO_PUSH_ENDPOINT`, `EXPO_PUSH_TOOL_URL`, pratinjau payload JSON dinamis, dan tombol **Salin Payload**.

---

## Tabel 1 — Pemetaan Rubrik Penilaian Modul 6

| No | Kriteria / Rubrik (Modul 6) | Bobot (%) | Folder & File | Status | Rentang Baris | Simbol / Fungsi / Konstanta | Cara Mencapai Rubrik | Status Kesiapan |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- | :--- | :---: |
| 1 | **Codelab 1:** Trigger alarm harian (`DAILY`) | Bagian dari 30% | `src/services/notificationService.ts` | BARU | `L165–L196` | `scheduleDailyActivityReminder` | Validasi jam (`0–23`) & menit (`0–59`), menjadwalkan trigger `DAILY` tanpa properti `repeats` (sesuai `.d.ts` SDK 58). | Siap |
| 2 | **Codelab 1:** UI form **Pengingat Harian** | Bagian dari 30% | `src/components/notifications/RemindersTab.tsx` | BARU | `L68–L101`, `L185–L230` | `handleSaveDailyReminder`, `parseBoundedInteger` | Input jam/menit dengan validasi inline dan tombol **Simpan Pengingat Harian**. | Siap |
| 3 | **Codelab 2:** Batal spesifik berdasarkan `notificationId` | Bagian dari 30% | `src/services/notificationService.ts` | BARU | `L198–L202` | `cancelSpecificNotification` | Hanya memanggil `Notifications.cancelScheduledNotificationAsync(notificationId)`. | Siap |
| 4 | **Codelab 2:** Penyimpanan ID terakhir & aksi batal di Context | Bagian dari 30% | `src/contexts/NotificationContext.tsx` | BARU | `L52–L54`, `L177–L190` | `lastScheduledNotificationId`, `cancelNotificationById` | Menyimpan ID terakhir & menyinkronkan ulang antrean `pendingNotifications`. | Siap |
| 5 | **Codelab 2:** UI daftar **Pengingat Aktif** + badge **`Terbaru`** | Bagian dari 30% | `src/components/notifications/RemindersTab.tsx` | BARU | `L149–L165`, `L271–L331` | `handleCancelItem`, `handleClearAll` | Menggabungkan kartu "Notifikasi Terakhir" ke dalam daftar antrean dengan penanda **`Terbaru`** dan tombol **Batal** per-item. | Siap |
| 6 | **Codelab 3:** Validator payload & resolusi rute + fallback `'/'` | Bagian dari 30% | `src/services/notificationService.ts` | BARU | `L297–L406` | `isNotificationPayloadRecord`, `extractNotificationPayload`, `resolveNotificationTarget`, `routeToNotificationTarget` | Whitelist rute statis & deep link `/activity/<id>`, fallback aman ke `'/'` bila tidak valid, tanpa cast `as Href` di layer UI. | Siap |
| 7 | **Codelab 3:** Listener 3 lifecycle + anti-duplikat cold-start | Bagian dari 30% | `src/hooks/useNotificationObserver.ts` | BARU | `L41–L123` | `useNotificationObserver`, `handledResponseIdsRef` | Menangani `foreground`, `background`, `cold-start`, menahan rute jika auth/router belum siap, dan `.remove()` di cleanup. | Siap |
| 8 | **Codelab 3:** Refleksi Vibe Coding (5 poin) | Bagian dari 30% | `pembahasan.md` | PERBARUI | Bagian *Vibe Coding Reflection* | 5 poin refleksi | Diperbarui dengan keputusan arsitektur refactoring modular. | Siap |
| 9 | **Pemberitahuan Lokal & Terjadwal** | 5% | `src/services/notificationService.ts` | BARU | `L37–L46`, `L122–L163`, `L204–L226` | `setNotificationHandler`, `scheduleInstantActivityNotification`, `scheduleDelayedActivityNotification`, `clearAllNotifications`, `getPendingScheduledNotifications` | Handler foreground (`shouldShowBanner`, `shouldShowList`, `shouldPlaySound`), trigger instan (`null`), tunda (`TIME_INTERVAL`), daftar antrean, dan clear all. | Siap |
| 10 | **Pemberitahuan Lokal & Terjadwal** (UI) | 5% | `src/components/notifications/RemindersTab.tsx` | BARU | `L103–L147`, `L232–L269` | `handleSendNow`, `handleSendDelayed` | Dua tombol sejajar **Kirim Sekarang** dan **Tunda 5 Detik** pada kartu **Uji Pengingat Cepat**. | Siap |
| 11 | **Pendaftaran Token Push** | 5% | `src/services/notificationService.ts` | BARU | `L79–L120`, `L239–L295` | `ensureAndroidNotificationChannel`, `ensureLocalNotificationReady`, `registerForPushNotificationsAsync` | Cek `Device.isDevice`, setup channel Android `MAX`, cek/minta izin, dan ambil `ExponentPushToken` dengan error handling aman. | Siap |
| 12 | **Pendaftaran Token Push** (UI) | 5% | `src/components/notifications/PushSettingsTab.tsx` | BARU | `L54–L68`, `L84–L171` | `handleActivatePush`, `handleCopyToken` | Kartu status Perangkat/Saluran/Izin, tombol **Aktifkan Notifikasi Push** / **Perbarui Token**, token selectable + **Salin Token**, serta error box ramah pengguna. | Siap |
| 13 | **Pengujian Pemberitahuan Push Jarak Jauh** | 10% | `src/services/notificationService.ts`, `src/components/notifications/PushSettingsTab.tsx` | BARU | `notificationService.ts:L21–L22`, `L408–L429`; `PushSettingsTab.tsx:L70–L73`, `L173–L225` | `buildSamplePushPayload`, `handleCopyPayload` | Accordion **Alat Uji Pengembang** (tertutup default) berisi endpoint, tool URL, pratinjau JSON dinamis, dan tombol **Salin Payload**. | Siap |
| 14 | **Penerima Pemberitahuan & Perutean Dalam Aplikasi** | 15% | `src/contexts/NotificationContext.tsx`, `src/app/_layout.tsx`, `src/components/NotificationBellButton.tsx`, `src/app/index.tsx` | BARU / EDIT | `NotificationContext.tsx:L39–L262`, `_layout.tsx:L5–L8`, `L54–L62`, `NotificationBellButton.tsx:L1–L90`, `index.tsx:L13`, `L51` | `NotificationProvider`, `NotificationBellButton` | Listener tunggal di root, sinkronisasi `notificationLogs` & `unreadCount`, dan ikon lonceng dengan badge angka (maks `9+`) atau titik pengingat. | Siap |
| 15 | **Penerima Pemberitahuan & Perutean** (Tab `Masuk`) | 15% | `src/components/notifications/NotificationHistoryTab.tsx` | BARU | `L65–L175` | `NotificationHistoryTab`, `handleToggleDetails` | Inbox bersih dengan expand **Detail Teknis**, pemanggilan `routeToNotificationTarget(router, entry.payload)`, dan `EmptyState` existing. | Siap |
| 16 | **Container Layar & Segmented Tab** | 15% | `src/app/notifications.tsx`, `src/components/notifications/NotificationTabBar.tsx`, `src/components/notifications/notificationStyles.ts` | REFACTOR / BARU | `notifications.tsx:L1–L156`, `NotificationTabBar.tsx:L1–L115`, `notificationStyles.ts:L1–L84` | `NotificationsScreen`, `NotificationTabBar`, `notificationTints`, `notificationSharedStyles` | Layar container ramping (~156 baris) dengan header **Notifikasi**, 3 tab (`Masuk`, `Pengingat`, `Pengaturan`) beserta badge count opsional, dan token style lokal terpusat. | Siap |
| 17 | **Deep Link Target Audit** | 15% | `src/app/activity/[id].tsx` | AUDIT | `L17–L38` | `ActivityDetailScreen` | Sudah aman terhadap ID tidak ditemukan tanpa crash. | Aman |
| 18 | **Jawab Pertanyaan** | 15% | `pembahasan.md` | PERBARUI | Bagian *Panduan Jawab Pertanyaan* | 7 poin Q&A | Menunjuk ke file & nomor baris terbaru pasca-refactor. | Siap |
| 19 | **Menyelesaikan Tantangan (Kode Langsung)** | 20% | `pembahasan.md` | PERBARUI | Bagian *Panduan Tantangan Kode Langsung* | 6 skenario modifikasi | Menunjuk ke file & nomor baris terbaru pasca-refactor. | Siap |

---

## Tabel 2 — Inventaris File (Sebelum vs Sesudah Refactor)

| File | Status | Baris | Keterangan |
| :--- | :---: | :---: | :--- |
| `src/app/notifications.tsx` | REFACTOR | **1.077 $\rightarrow$ 156** | Dipangkas 85,5% menjadi container tipis (SafeArea, header, tab bar, feedback banner). |
| `src/components/notifications/notificationStyles.ts` | BARU | 84 | Token warna tint (`notificationTints`) dan style bersama (`notificationSharedStyles`). |
| `src/components/notifications/NotificationTabBar.tsx` | BARU | 115 | Segmented tab 3 menu (`Masuk`, `Pengingat`, `Pengaturan`) + badge count opsional. |
| `src/components/notifications/RemindersTab.tsx` | BARU | 446 | Pengingat Harian, Uji Pengingat Cepat, dan Pengingat Aktif terpadu dengan badge `Terbaru`. |
| `src/components/notifications/PushSettingsTab.tsx` | BARU | 326 | Status perangkat/izin/token + accordion tertutup **Alat Uji Pengembang**. |
| `src/components/notifications/NotificationHistoryTab.tsx` | BARU | 290 | Kotak masuk bersih + expand **Detail Teknis** + `routeToNotificationTarget`. |
| `src/types/notification.ts` | TETAP | 86 | Kontrak tipe ketat untuk notifikasi. |
| `src/services/notificationService.ts` | EDIT | 428 $\rightarrow$ 429 | Mengganti `lightColor: '#315B49'` menjadi `colors.primary` (import `colors`). |
| `src/hooks/useNotificationObserver.ts` | TETAP | 123 | Listener 3 lifecycle + deduplikasi `useRef<Set<string>>` + `.remove()`. |
| `src/contexts/NotificationContext.tsx` | TETAP | 262 | Provider global tunggal & sinkronisasi state. |
| `src/components/NotificationBellButton.tsx` | TETAP | 90 | Tombol lonceng dengan badge angka / titik indikator. |
| `src/components/index.ts` | TETAP | 6 | Barrel export termasuk `NotificationBellButton`. |
| `src/app/_layout.tsx` | TETAP | 62 | Integrasi `NotificationProvider` di dalam `AuthProvider`. |
| `src/app/index.tsx` | TETAP | 305 | Pemasangan `NotificationBellButton` di header `styles.top`. |
| `app.json`, `.gitignore`, serta seluruh file Modul 1–5 (`BottomNav.tsx`, `databaseService.ts`, `gpsService.ts`, `nominatimService.ts`, `trackingService.ts`, `auth/*`, `useJourneyTracking.ts`, `useBatteryStatus.ts`, `tracking.tsx`, `record.tsx`, `stats.tsx`, `timeline.tsx`, `search.tsx`, `profile.tsx`, `login.tsx`, `document.tsx`, `activity/[id].tsx`) | TERLINDUNGI | Tidak berubah | 0 perubahan agar fitur Modul 1–5 & konfigurasi build tetap utuh. |
