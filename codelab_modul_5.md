# Modul 5 — Native Device Access (Codelab 1–3)

# copy paste langsung dari tahap 1 sampai akhir

## Struktur Arsitektur Proyek

```text
codelab-module-5/
├── app/
│   ├── _layout.tsx    # Konfigurasi Stack Navigation
│   ├── index.tsx      # Halaman Utama (Home Screen)
│   ├── location.tsx   # Codelab 1: Location / GPS
│   ├── document.tsx   # Codelab 2: Document Picker
│   └── camera.tsx     # Codelab 3: Camera & Switch Camera
├── assets/
├── app.json
├── package.json
└── tsconfig.json
```

---

## Tahap 1: Setup Environment & Arsitektur (PowerShell)

1. Buat folder proyek baru (misalnya `codelab-module-5`), masuk ke dalam folder tersebut, klik kanan lalu pilih **Open in Terminal**.
2. Jalankan setiap sel perintah di bawah ini secara berurutan (klik tombol **Copy** pada masing-masing sel lalu tempel ke PowerShell):

**1. Inisialisasi proyek Expo `blank-typescript` di folder aktif:**
```powershell
npx create-expo-app@latest . --template blank-typescript --yes
```

**2. Instal Expo Router, platform web runtime, & seluruh library native Modul 5:**
```powershell
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar react-dom react-native-web @expo/metro-runtime expo-camera expo-location expo-document-picker
```

**3. Hapus file entry bawaan template blank yang tidak terpakai:**
```powershell
Remove-Item -Force -ErrorAction SilentlyContinue App.tsx, index.ts
```

**4. Set entry point `package.json` ke `expo-router/entry`:**
```powershell
@'
const fs = require("fs");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
pkg.main = "expo-router/entry";
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2));
'@ | node
```

**5. Konfigurasi `scheme` dan merge permission plugins di `app.json`:**
```powershell
@'
const fs = require("fs");
const appConfig = JSON.parse(fs.readFileSync("app.json", "utf8"));
const existingPlugins = Array.isArray(appConfig.expo.plugins) ? appConfig.expo.plugins : [];
const filteredPlugins = existingPlugins.filter(
  (p) => !["expo-router", "expo-camera", "expo-location"].includes(Array.isArray(p) ? p[0] : p)
);

appConfig.expo.scheme = "codelab-module-5";
appConfig.expo.plugins = [
  ...filteredPlugins,
  "expo-router",
  ["expo-camera", { "cameraPermission": "Izinkan aplikasi mengakses kamera." }],
  ["expo-location", { "locationWhenInUsePermission": "Izinkan aplikasi mengakses lokasi Anda." }]
];
fs.writeFileSync("app.json", JSON.stringify(appConfig, null, 2));
'@ | node
```

**6. Buat folder `app/` dan 5 file arsitektur sesuai Modul 5:**
```powershell
New-Item -ItemType Directory -Force -Path "app" | Out-Null
```
```powershell
New-Item -ItemType File -Force -Path "app/_layout.tsx", "app/index.tsx", "app/location.tsx", "app/document.tsx", "app/camera.tsx" | Out-Null
```

> [!IMPORTANT]
> **Pencegahan Layar Blank Putih (Critical):**
> Pastikan seluruh 5 file di dalam folder `app/` telah terisi *source code* lengkap pada **Tahap 2** sebelum menjalankan server Expo. Expo Router menggunakan *file-based routing*; apabila ada file route yang masih kosong (0-byte), sistem akan melempar *runtime error* (`Element type is invalid: expected a string or class/function but got: undefined`) yang berakibat layar menjadi *blank* putih.

---

## Tahap 2: Implementasi Source Code

### 1. `app/_layout.tsx`
```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Device Access",
        }}
      />
      <Stack.Screen
        name="camera"
        options={{
          title: "Camera",
        }}
      />
      <Stack.Screen
        name="location"
        options={{
          title: "Location",
        }}
      />
      <Stack.Screen
        name="document"
        options={{
          title: "Documents",
        }}
      />
    </Stack>
  );
}
```

### 2. `app/index.tsx`
```tsx
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Native Device Access</Text>

      <Text style={styles.subtitle}>
        Contoh akses fitur perangkat menggunakan Expo
      </Text>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/camera")}
      >
        <Text style={styles.buttonText}>Camera</Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/location")}
      >
        <Text style={styles.buttonText}>Location / GPS</Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/document")}
      >
        <Text style={styles.buttonText}>Document Picker</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
  },
  button: {
    backgroundColor: "#222",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
```

### 3. `app/location.tsx` (Codelab 1)
```tsx
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import * as Location from "expo-location";

export default function LocationScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null
  );

  async function getLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Permission denied");
      return;
    }

    const currentLocation = await Location.getCurrentPositionAsync({});
    setLocation(currentLocation);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location / GPS</Text>

      <Pressable style={styles.button} onPress={getLocation}>
        <Text style={styles.buttonText}>Ambil Lokasi</Text>
      </Pressable>

      {location && (
        <View style={styles.result}>
          <Text style={styles.label}>Latitude</Text>
          <Text style={styles.value}>{location.coords.latitude}</Text>

          <Text style={styles.label}>Longitude</Text>
          <Text style={styles.value}>{location.coords.longitude}</Text>

          <Text style={styles.label}>Accuracy</Text>
          <Text style={styles.value}>{location.coords.accuracy} meter</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#111111",
  },
  button: {
    backgroundColor: "#1f1f1f",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 24,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  result: {
    backgroundColor: "#eaeaea",
    padding: 18,
    borderRadius: 12,
  },
  label: {
    fontSize: 13,
    color: "#666666",
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111111",
    marginTop: 2,
  },
});
```

### 4. `app/document.tsx` (Codelab 2)
```tsx
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import * as DocumentPicker from "expo-document-picker";

export default function DocumentScreen() {
  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  async function pickDocument() {
    const result = await DocumentPicker.getDocumentAsync({});

    if (!result.canceled) {
      setDocument(result.assets[0]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Document Access</Text>

      <Pressable style={styles.button} onPress={pickDocument}>
        <Text style={styles.buttonText}>Pilih Dokumen</Text>
      </Pressable>

      {document && (
        <View style={styles.result}>
          <Text style={styles.label}>Nama File</Text>
          <Text style={styles.value}>{document.name}</Text>

          <Text style={styles.label}>Ukuran</Text>
          <Text style={styles.value}>
            {document.size ? `${document.size} bytes` : "Tidak diketahui"}
          </Text>

          <Text style={styles.label}>MIME Type</Text>
          <Text style={styles.value}>
            {document.mimeType ?? "Tidak diketahui"}
          </Text>

          <Text style={styles.label}>URI</Text>
          <Text style={styles.uri}>{document.uri}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#111111",
  },
  button: {
    backgroundColor: "#1f1f1f",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 24,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  result: {
    backgroundColor: "#eaeaea",
    padding: 18,
    borderRadius: 12,
  },
  label: {
    fontSize: 13,
    color: "#666666",
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111111",
    marginTop: 2,
  },
  uri: {
    fontSize: 13,
    color: "#222222",
    marginTop: 2,
  },
});
```

### 5. `app/camera.tsx` (Codelab 3)
```tsx
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  if (!permission) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Memeriksa permission kamera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Aplikasi membutuhkan akses kamera
        </Text>
        <Pressable style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.buttonText}>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} />
      <View style={styles.controls}>
        <Pressable style={styles.switchButton} onPress={toggleCameraFacing}>
          <Text style={styles.buttonText}>Ganti Kamera</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    flex: 1,
  },
  controls: {
    position: "absolute",
    bottom: 40,
    left: 24,
    right: 24,
    alignItems: "center",
  },
  switchButton: {
    backgroundColor: "#1f1f1f",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f5f5f5",
  },
  permissionText: {
    fontSize: 16,
    color: "#222222",
    marginBottom: 16,
    textAlign: "center",
  },
  permissionButton: {
    backgroundColor: "#1f1f1f",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
```

---

## Tahap 3: Validasi & Menjalankan Aplikasi

**1. Verifikasi kompilasi TypeScript (wajib 0 error sebelum server dinyalakan):**
```powershell
npx tsc --noEmit
```

**2. Jalankan server Expo dengan membersihkan cache (mencegah layar blank putih):**
```powershell
npx expo start -c
```

**3. Atau jalankan langsung untuk target Expo Go di perangkat fisik:**
```powershell
npx expo start --go -c
```

### Checklist Uji Coba
- [ ] **Location / GPS**: Halaman awal tidak menampilkan koordinat (`null`), menolak izin memunculkan *alert* tanpa *crash*, dan menyetujui izin menampilkan `Latitude`, `Longitude`, serta `Accuracy`.
- [ ] **Document Picker**: Memilih file menampilkan `Nama File`, `Ukuran` (bytes), `MIME Type`, dan `URI`; membatalkan pemilihan (*Cancel*) tidak menimbulkan *error*.
- [ ] **Camera**: Permintaan izin kamera berjalan normal, *preview* kamera tampil penuh (`flex: 1`), dan tombol **Ganti Kamera** dapat menukar lensa depan dan belakang berulang kali.

### Panduan Troubleshooting Layar Blank Putih
1. **File Kosong / Belum Terisi**: Pastikan kelima file (`_layout.tsx`, `index.tsx`, `location.tsx`, `document.tsx`, `camera.tsx`) telah terisi penuh sebelum menjalankan `npx expo start`. Jangan biarkan ada file berukuran 0-byte.
2. **Cache Metro Bundler**: Gunakan flag `-c` (`npx expo start -c`) agar Metro mereset cache rute lama dan memuat arsitektur `expo-router/entry` secara segar.
3. **Dependensi Web**: Jika melakukan preview pada browser (Web), pastikan paket `react-dom`, `react-native-web`, dan `@expo/metro-runtime` sudah terpasang.

---

## Referensi Codelab Modul 5

| Bagian Modul | File Target | Library Utama | Cakupan Halaman PDF | Fokus Implementasi & Validasi |
| :--- | :--- | :--- | :--- | :--- |
| **CODELAB-1** | `app/location.tsx` | `expo-location` | Halaman 7–24 (Codelab di hal. 18) | Meminta izin lokasi foreground, mengambil koordinat (latitude, longitude, accuracy), serta menangani state null dan penolakan izin. |
| **CODELAB-2** | `app/document.tsx` | `expo-document-picker` | Halaman 24–35 (Codelab di hal. 28) | Membuka system file picker (tanpa runtime permission), membedakan Success vs Canceled Result, dan menampilkan name, size, mimeType, serta uri. |
| **CODELAB-3** | `app/camera.tsx` | `expo-camera` | Halaman 35–44 (Codelab di hal. 41) | Mengelola izin via hook useCameraPermissions(), menampilkan live preview layar penuh (flex: 1), dan menambahkan tombol switch kamera depan/belakang. |