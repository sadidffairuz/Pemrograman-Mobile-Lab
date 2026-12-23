# Pembahasan Teknis Modul 6 — Push Notification (`jejakku`)

Dokumen ini disinkronkan penuh dengan struktur modular terbaru pasca-refactoring (`npx tsc --noEmit` lolos `exit code: 0`, 0 komentar di seluruh file kode).

---

## 1. Keputusan Refactoring Arsitektur

Sebelum refactoring, seluruh UI, logika form, pengujian push, dan riwayat menumpuk di `src/app/notifications.tsx` (1.077 baris) serta memuat label berbau tugas (`Codelab 1`, `Codelab 2`, `MODUL 6 · NOTIFIKASI`, badge `COLD-START` mencolok). Setelah refactoring:
1. `src/app/notifications.tsx` dipangkas menjadi **156 baris** (hanya layout, header **Notifikasi**, `NotificationTabBar`, feedback banner, dan switch tab).
2. Seluruh komponen tab & style bersama dipecah ke `src/components/notifications/`, mengikuti pola folder existing `src/components/auth/`.
3. Seluruh copywriting dibersihkan menjadi bahasa produk `jejakku` yang natural; detail teknis pengujian (`Alat Uji Pengembang` & `Detail Teknis` log) tetap mudah diakses dalam 1 tap via *accordion*.
4. Warna tint lokal disatukan di `notificationTints` (`src/components/notifications/notificationStyles.ts:L4–L10`) dan `lightColor` di `notificationService.ts:L89` menggunakan `colors.primary`.
5. Cast `as Href` dihilangkan dari layer UI; `NotificationHistoryTab.tsx` memanggil helper terpusat `routeToNotificationTarget(router, entry.payload)`.

---

## 2. Pembahasan Per Rubrik & Per Blok Baris

### A. Codelab 1 — Trigger Alarm Harian (`SchedulableTriggerInputTypes.DAILY`)
* **Lokasi:** `src/services/notificationService.ts:L165–L196` (`scheduleDailyActivityReminder`) & `src/components/notifications/RemindersTab.tsx:L68–L101`, `L185–L230`
* **Apa yang dilakukan:** Memvalidasi jam (`0–23`) dan menit (`0–59`) via `parseBoundedInteger` (`RemindersTab.tsx:L27–L41`), lalu menjadwalkan trigger `DAILY` tanpa properti `repeats` (sesuai `.d.ts` `expo-notifications ~58.1.12`).
* **Alur data:** Form **Pengingat Harian** $\rightarrow$ `handleSaveDailyReminder` $\rightarrow$ `NotificationContext.scheduleDailyReminder` $\rightarrow$ `scheduleDailyActivityReminder` $\rightarrow$ ID tersimpan ke `lastScheduledNotificationId` dan daftar **Pengingat Aktif** diperbarui.

### B. Codelab 2 — Pembatalan Spesifik Berdasarkan `notificationId`
* **Lokasi:** `src/services/notificationService.ts:L198–L202` (`cancelSpecificNotification`), `src/contexts/NotificationContext.tsx:L177–L190` (`cancelNotificationById`), & `src/components/notifications/RemindersTab.tsx:L149–L165`, `L271–L331`
* **Apa yang dilakukan:** Kartu "Notifikasi Terakhir" yang sebelumnya duplikat dilebur ke dalam daftar **Pengingat Aktif**. Item yang cocok dengan `lastScheduledNotificationId` ditandai badge kecil **`Terbaru`**, dan tombol **Batal** hanya memanggil `cancelScheduledNotificationAsync(notificationId)` untuk ID tersebut.
* **Alur data:** Klik **Batal** pada item $\rightarrow$ `handleCancelItem(item.id)` $\rightarrow$ `cancelNotificationById` $\rightarrow$ `refreshPendingNotifications()`.

### C. Codelab 3 — Perutean Payload, 3 Lifecycle, & Fallback ke `'/'`
* **Lokasi:** `src/services/notificationService.ts:L297–L406`, `src/hooks/useNotificationObserver.ts:L41–L123`, & `src/contexts/NotificationContext.tsx:L39–L262`
* **Apa yang dilakukan:**
  * `extractNotificationPayload` & `resolveNotificationTarget` memvalidasi payload eksternal tanpa `any`, mengizinkan whitelist rute statis & deep link `/activity/<id>`, serta fallback ke `'/'` bila tidak valid.
  * `useNotificationObserver` memasang 3 jalur lifecycle (`foreground`, `background`, `cold-start`), memakai `handledResponseIdsRef` (`useRef<Set<string>>` di `L52`) untuk mencegah duplikasi cold-start, menahan navigasi bila auth/router belum siap (`pendingRouteRef`), dan memanggil `.remove()` pada cleanup `useEffect` (`L116–L121`).

### D. Pemberitahuan Lokal & Terjadwal (Bobot 5%)
* **Lokasi:** `src/services/notificationService.ts:L37–L46`, `L122–L163`, `L204–L226` & `src/components/notifications/RemindersTab.tsx:L103–L147`, `L232–L269`
* **Apa yang dilakukan:** `setNotificationHandler` dipasang di top-level (dijaga `Platform.OS !== 'web'`) dengan `shouldShowBanner`, `shouldShowList`, `shouldPlaySound`. Kartu **Uji Pengingat Cepat** menyediakan dua tombol ringkas: **Kirim Sekarang** (`trigger: null`) dan **Tunda 5 Detik** (`TIME_INTERVAL`).

### E. Pendaftaran Token Push (Bobot 5%)
* **Lokasi:** `src/services/notificationService.ts:L79–L120`, `L239–L295` & `src/components/notifications/PushSettingsTab.tsx:L54–L68`, `L84–L171`
* **Apa yang dilakukan:** Menjalankan 4 tahap berurutan (`Device.isDevice`, setup Android Notification Channel `MAX`, cek/minta izin, dan `getExpoPushTokenAsync`). Error pada emulator, izin ditolak, Expo Go, atau `projectId` yang belum diset ditangkap secara aman dan ditampilkan dalam Bahasa Indonesia.

### F. Pengujian Pemberitahuan Push Jarak Jauh (Bobot 10%)
* **Lokasi:** `src/services/notificationService.ts:L21–L22`, `L408–L429` & `src/components/notifications/PushSettingsTab.tsx:L70–L73`, `L173–L225`
* **Apa yang dilakukan:** Panel lipat **Alat Uji Pengembang** tertutup secara default agar tampilan tetap bersih seperti aplikasi produksi. Saat diketuk, panel menampilkan `EXPO_PUSH_ENDPOINT`, `EXPO_PUSH_TOOL_URL`, pratinjau payload JSON dinamis, dan tombol **Salin Payload**.

### G. Kotak Masuk, Tab Bar, & Lonceng Beranda (Bobot 15%)
* **Lokasi:** `src/components/notifications/NotificationHistoryTab.tsx:L65–L175`, `src/components/notifications/NotificationTabBar.tsx:L20–L65`, `src/components/NotificationBellButton.tsx:L1–L90`, & `src/app/notifications.tsx:L22–L96`
* **Apa yang dilakukan:** Tab **`Masuk`** menampilkan kartu inbox bersih; mengetuk kartu membuka *accordion* **Detail Teknis** (`L140–L168`) yang berisi sumber lifecycle, rute + status fallback, JSON payload, dan tombol **Buka Halaman Tujuan** via `routeToNotificationTarget(router, entry.payload)`.

---

## 3. Empat Payload JSON Uji Siap Tempel (`https://expo.dev/notifications`)

1. **Uji Foreground:**
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Pengingat Jejakku",
  "body": "Notifikasi foreground berhasil diterima.",
  "sound": "default",
  "data": {
    "screen": "/notifications",
    "message": "Uji foreground"
  }
}
```

2. **Uji Background ke `/tracking`:**
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Waktunya Melacak Perjalanan",
  "body": "Ketuk untuk membuka mode Rekam otomatis.",
  "sound": "default",
  "data": {
    "screen": "/tracking",
    "message": "Uji background ke tracking"
  }
}
```

3. **Uji Cold-Start Deep Link ke `/activity/1` (ID dari `src/data/activities.ts`):**
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Jejak Kampus UMM",
  "body": "Ketuk untuk membuka detail aktivitas ID 1.",
  "sound": "default",
  "data": {
    "screen": "/activity/[id]",
    "activityId": "1",
    "message": "Uji cold-start deep link"
  }
}
```

4. **Uji Fallback (`screen` tidak valid $\rightarrow$ otomatis ke `/`):**
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Uji Fallback Rute",
  "body": "Ketuk untuk memastikan aplikasi mengarah ke Beranda.",
  "sound": "default",
  "data": {
    "screen": "/halaman-tidak-dikenal",
    "message": "Uji fallback"
  }
}
```

**Contoh Format HTTP Backend (`POST https://exp.host/--/api/v2/push/send`):**
```http
POST https://exp.host/--/api/v2/push/send
Content-Type: application/json
Accept: application/json

{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Pembaruan Perjalanan Jejakku",
  "body": "Ketuk notifikasi ini untuk membuka layar tujuan.",
  "sound": "default",
  "data": {
    "screen": "/tracking",
    "message": "Dikirim via Expo Push API"
  }
}
```

---

## 4. Draf Vibe Coding Reflection (5 Poin — Modul 6)

1. **Strategi:** Mengintegrasikan Modul 6 mengikuti pola arsitektur existing (`types -> services -> hooks -> contexts -> components -> app`), membaca definisi tipe `.d.ts` `expo-notifications`, lalu melakukan refactoring untuk memecah `notifications.tsx` menjadi 5 modul kecil agar mudah dibaca dan dirawat.
2. **Prompt:** Membatasi perubahan hanya pada file Modul 6, melarang komentar kode dan `any`, melarang modifikasi file konfigurasi build/Modul 1–5, serta meminta pembersihan label berbau tugas agar UI menyatu sebagai fitur asli `jejakku`.
3. **Evaluasi:** Memvalidasi ulang seluruh tipe dengan `npx tsc --noEmit` (`exit code: 0`), mengecek 0 komentar dengan `Select-String`, dan memverifikasi tidak ada string `Codelab`/`Misi`/`Seblak`/`HQ` yang tersisa di UI.
4. **Debugging:** Pada tahap awal, `tsc` menangkap error `TS2314` pada `Pick<Router, 'push'>` di `notificationService.ts:L398` (diperbaiki menjadi `{ push: (href: Href) => void }`). Saat refactoring, cast `as Href` di UI dihapus dengan mengarahkan tombol **Buka Halaman Tujuan** langsung ke `routeToNotificationTarget`, dan hex warna yang tersebar dipusatkan ke `notificationTints`.
5. **Pemahaman:** `routeToNotificationTarget` (`notificationService.ts:L398–L406`) menormalisasi payload `unknown` via `extractNotificationPayload`, memvalidasi rute tujuan lewat `resolveNotificationTarget` terhadap `ALLOWED_STATIC_ROUTES` atau pola `/activity/<id>` (fallback `'/'`), lalu memanggil `router.push` secara terpusat.

---

## 5. Panduan Jawab Pertanyaan (Bobot 15%)

1. **Apa bedanya notifikasi lokal dan remote push?**
   Lokal dipicu offline oleh perangkat (`src/services/notificationService.ts:L122–L196`); remote push dikirim server eksternal ke `EXPO_PUSH_ENDPOINT` (`L21`, `L408–L429`) lalu diteruskan ke APNs/FCM.
2. **Mengapa perlu memeriksa `Device.isDevice`?**
   Emulator tidak memiliki token perangkat keras push yang valid (`src/services/notificationService.ts:L240–L249`).
3. **Mengapa Android wajib menggunakan Notification Channel `AndroidImportance.MAX`?**
   Sejak Android 8.0+, channel mengatur prioritas banner *heads-up*, suara, dan getaran (`src/services/notificationService.ts:L79–L96`).
4. **Mengapa `notificationId` harus disimpan?**
   Agar aplikasi dapat membatalkan satu pengingat spesifik dengan `cancelScheduledNotificationAsync(notificationId)` (`src/services/notificationService.ts:L198–L202` & `src/contexts/NotificationContext.tsx:L52–L54`).
5. **Apa beda `google-services.json` dan Admin SDK / Service Account JSON?**
   `google-services.json` adalah konfigurasi klien yang dirujuk di `app.json`, sedangkan Admin SDK / Service Account JSON dipakai server/EAS untuk otentikasi OAuth 2.0 FCM HTTP v1 dan tidak pernah disertakan di kode aplikasi.
6. **Mengapa `.remove()` wajib dipanggil di cleanup `useEffect`?**
   Mencegah *memory leak* dan *zombie listener* (`src/hooks/useNotificationObserver.ts:L116–L121`).
7. **Bagaimana mendeteksi 3 state lifecycle?**
   `foreground` via `addNotificationReceivedListener` (`L104–L108`), `background` via `addNotificationResponseReceivedListener` (`L110–L113`), dan `cold-start` via `getLastNotificationResponseAsync()` (`L98–L102`).

---

## 6. Panduan Tantangan Kode Langsung / Live Modification (Bobot 20%)

| Skenario Modifikasi Aslab | File & Baris Exact | Langkah Cepat |
| :--- | :--- | :--- |
| **Ubah jam/menit default pengingat harian** | `src/services/notificationService.ts:L23–L24` | Ubah `DAILY_REMINDER_DEFAULT_HOUR` / `DAILY_REMINDER_DEFAULT_MINUTE`. |
| **Ubah jeda detik notifikasi tertunda** | `src/services/notificationService.ts:L20` | Ubah `DEFAULT_DELAY_SECONDS` (otomatis memperbarui label tombol di `RemindersTab.tsx`). |
| **Tambah field kustom di payload & tampilkan di UI** | `src/types/notification.ts:L15–L21`, `src/services/notificationService.ts:L303–L339` | Tambah properti opsional di `NotificationPayload`, ekstrak di `extractNotificationPayload`, lalu render di blok **Detail Teknis** (`NotificationHistoryTab.tsx:L140–L168`). |
| **Batal 1 notifikasi spesifik** | `src/services/notificationService.ts:L198–L202`, `src/components/notifications/RemindersTab.tsx:L149–L165` | Panggil `cancelNotificationById(targetId)` dari `useNotifications()`. |
| **Tambah rute baru di whitelist / ubah fallback** | `src/services/notificationService.ts:L19`, `L26–L35` | Tambah rute ke `ALLOWED_STATIC_ROUTES` atau ubah `DEFAULT_FALLBACK_ROUTE`. |
| **Ubah batas angka atau warna badge lonceng** | `src/components/NotificationBellButton.tsx:L7`, `L64–L89` | Ubah `MAX_DISPLAYED_BADGE_COUNT` atau style `badge`/`dot`. |
