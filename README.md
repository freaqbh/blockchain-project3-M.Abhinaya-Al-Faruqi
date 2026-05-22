# Project 2: Course Reward System — Smart Contract

## Deskripsi

Smart contract **CourseReward** adalah sistem reward berbasis blockchain untuk mahasiswa yang menyelesaikan kursus. Owner (dosen) dapat mengatur jumlah reward, mengelola whitelist mahasiswa, dan menetapkan deadline klaim. Mahasiswa dapat mengklaim reward mereka satu kali.

Project ini dibangun menggunakan **Hardhat v3** dengan **TypeScript**, **Solidity 0.8.28**, dan framework testing **Mocha + Chai + Ethers.js**.

## Anggota Kelompok

- M. Abhinaya Al Faruqi (5027231011)

## Fitur

### Fitur Wajib

- ✅ Owner (dosen) bisa mengatur reward amount
- ✅ Mahasiswa bisa claim reward (sekali saja)
- ✅ Tracking siapa saja yang sudah claim
- ✅ Event logging untuk setiap aksi penting

### Fitur Bonus

- ✅ **Whitelist** — Owner bisa menambah/menghapus mahasiswa yang boleh claim
- ✅ **Deadline Claim** — Owner bisa menetapkan batas waktu klaim
- ✅ **Multiple Reward Tiers** — Owner bisa mengubah reward amount untuk tier berbeda

## Spesifikasi Smart Contract

### State Variables (5)

| Variable           | Tipe      | Deskripsi                                      |
| ------------------ | --------- | ---------------------------------------------- |
| `owner`            | `address` | Alamat owner contract (dosen)                  |
| `rewardAmount`     | `uint256` | Jumlah reward per klaim                        |
| `claimDeadline`    | `uint256` | Deadline timestamp untuk klaim (0 = tanpa)     |
| `whitelistEnabled` | `bool`    | Apakah whitelist aktif                         |
| `totalClaimed`     | `uint256` | Total jumlah klaim yang sudah dilakukan        |

### Mappings (3)

| Mapping      | Tipe                           | Deskripsi                         |
| ------------ | ------------------------------ | --------------------------------- |
| `rewards`    | `mapping(address => uint256)`  | Reward balance per mahasiswa      |
| `hasClaimed` | `mapping(address => bool)`     | Status apakah sudah claim         |
| `whitelist`  | `mapping(address => bool)`     | Status whitelist per mahasiswa    |

### Functions (7)

| Function              | Akses       | Deskripsi                              |
| --------------------- | ----------- | -------------------------------------- |
| `claimReward()`       | Public      | Mahasiswa klaim reward (sekali)        |
| `setRewardAmount()`   | `onlyOwner` | Mengatur jumlah reward                 |
| `setClaimDeadline()`  | `onlyOwner` | Mengatur deadline klaim                |
| `addToWhitelist()`    | `onlyOwner` | Menambah mahasiswa ke whitelist        |
| `removeFromWhitelist()` | `onlyOwner` | Menghapus mahasiswa dari whitelist   |
| `setWhitelistEnabled()` | `onlyOwner` | Toggle whitelist on/off              |
| `getStudentReward()`  | View        | Melihat reward balance mahasiswa       |

### Modifiers (1)

| Modifier    | Deskripsi                              |
| ----------- | -------------------------------------- |
| `onlyOwner` | Membatasi akses hanya untuk owner      |

### Events (4)

| Event                  | Deskripsi                              |
| ---------------------- | -------------------------------------- |
| `RewardClaimed`        | Emitted saat mahasiswa claim reward    |
| `RewardAmountChanged`  | Emitted saat reward amount diubah      |
| `StudentWhitelisted`   | Emitted saat whitelist diupdate        |
| `DeadlineChanged`      | Emitted saat deadline diubah           |

## Struktur Project

```
project-smart-contract-ts/
├── contracts/
│   └── CourseReward.sol            # Smart contract utama
├── test/
│   └── CourseReward.ts             # Unit tests (33 test cases)
├── scripts/
│   ├── deploy.ts                   # Deployment script
│   └── interact.ts                 # Interaction script
├── ignition/
│   └── modules/
│       └── CourseReward.ts         # Hardhat Ignition module
├── hardhat.config.ts               # Konfigurasi Hardhat
├── package.json
├── tsconfig.json
└── README.md                       # Dokumentasi project
```

## Cara Menjalankan

### Prerequisites

- **Node.js** v18+ ([Download](https://nodejs.org))
- **npm** v9+
- **Git**

Cek instalasi:

```bash
node -v   # v18.x.x atau lebih baru
npm -v    # 9.x.x atau lebih baru
```

### Installation

```bash
git clone <repository-url>
cd project-smart-contract-ts
npm install
```

### Compile

```bash
npx hardhat compile
```

Output yang diharapkan:

```
Compiled 1 Solidity file with solc 0.8.28 (evm target: cancun)
```

### Test

Jalankan semua test:

```bash
npx hardhat test
```

Jalankan test CourseReward saja:

```bash
npx hardhat test test/CourseReward.ts
```

Output yang diharapkan:

```
  CourseReward
    Deployment
      ✔ Should set the correct owner
      ✔ Should set the correct initial reward amount
      ✔ Should initialize totalClaimed to 0
      ✔ Should initialize whitelist as disabled
      ✔ Should initialize claimDeadline to 0 (no deadline)
    Claim Reward
      ✔ Should allow a student to claim reward
      ✔ Should increment totalClaimed after each claim
      ✔ Should allow different students to claim
      ✔ Should use the current reward amount at time of claim
    Claim Reward - Negative
      ✔ Should not allow student to claim twice
      ✔ Should reject claim after deadline has passed
      ✔ Should reject non-whitelisted student when whitelist is enabled
    Access Control
      ✔ Should allow owner to change reward amount
      ✔ Should reject non-owner changing reward amount
      ✔ Should allow owner to set claim deadline
      ✔ Should reject non-owner setting claim deadline
      ✔ Should reject non-owner toggling whitelist
      ✔ Should reject non-owner adding to whitelist
    Events
      ✔ Should emit RewardClaimed event
      ✔ Should emit RewardAmountChanged event
      ✔ Should emit StudentWhitelisted event when adding
      ✔ Should emit StudentWhitelisted event when removing
      ✔ Should emit DeadlineChanged event
    Whitelist
      ✔ Should add student to whitelist
      ✔ Should remove student from whitelist
      ✔ Should allow whitelisted student to claim when whitelist is enabled
      ✔ Should reject adding zero address to whitelist
      ✔ Should reject removing zero address from whitelist
    Edge Cases
      ✔ Should allow claim when deadline is 0 (no deadline)
      ✔ Should allow claim when whitelist is disabled even if not listed
      ✔ Should reject setting reward amount to 0
      ✔ Should return 0 reward for student who has not claimed
    Creative: Full Lifecycle
      ✔ Should handle a complete course reward workflow

  33 passing
```

### Deploy (Local)

**Terminal 1** — Jalankan Hardhat Node:

```bash
npx hardhat node
```

**Terminal 2** — Deploy contract:

```bash
npx hardhat run scripts/deploy.ts --network localhost
```

Atau untuk Ganache (port 7545):

```bash
npx hardhat run scripts/deploy.ts --network ganache
```

### Interaksi dengan Contract

```bash
npx hardhat run scripts/interact.ts --network localhost
```

Output yang diharapkan:

```
=== CourseReward Interaction ===

Contract deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
Owner: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Student1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Student2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC

--- Initial State ---
Reward Amount: 100
Total Claimed: 0

--- Student1 claiming reward ---
Student1 hasClaimed: true
Student1 rewards: 100

--- Owner changing reward amount to 200 ---
New reward amount: 200

--- Student2 claiming reward (at new amount) ---
Student2 hasClaimed: true
Student2 rewards: 200

--- Final State ---
Total Claimed: 2
Student1 rewards: 100
Student2 rewards: 200

=== Done ===
```

## Konfigurasi Network

File `hardhat.config.ts` mendukung beberapa network:

| Network          | Tipe             | URL                       | Keterangan                  |
| ---------------- | ---------------- | ------------------------- | --------------------------- |
| `hardhatMainnet` | EDR (Simulated)  | —                         | Built-in Hardhat network    |
| `localhost`      | HTTP             | `http://127.0.0.1:8545`   | Hardhat Node lokal          |
| `ganache`        | HTTP             | `http://127.0.0.1:7545`   | Ganache GUI/CLI             |
| `sepolia`        | HTTP             | Via environment variable  | Ethereum Sepolia testnet    |

## Contract Address

Setelah deploy ke local network:

```
CourseReward deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

> **Catatan:** Address akan berbeda setiap kali restart Hardhat Node.

## Testing

### Ringkasan Test

| Kategori                  | Jumlah Test | Deskripsi                                 |
| ------------------------- | ----------- | ----------------------------------------- |
| Deployment                | 5           | Inisialisasi owner, reward, state awal    |
| Claim Reward (Positive)   | 4           | Klaim sukses, multi-student, reward tier  |
| Claim Reward (Negative)   | 3           | Double claim, deadline, whitelist          |
| Access Control            | 6           | Owner vs non-owner untuk setiap function  |
| Events                    | 5           | Emisi event untuk setiap aksi             |
| Whitelist                 | 5           | Add, remove, claim via whitelist          |
| Edge Cases                | 4           | Boundary values, default states           |
| Creative (Lifecycle)      | 1           | Full workflow end-to-end                  |
| **Total**                 | **33**      |                                           |

## Teknologi yang Digunakan

| Teknologi       | Versi    | Keterangan                           |
| --------------- | -------- | ------------------------------------ |
| Solidity        | 0.8.28   | Bahasa smart contract                |
| Hardhat         | 3.x      | Development framework                |
| TypeScript      | 6.x      | Bahasa scripting                     |
| Ethers.js       | 6.x      | Library interaksi Ethereum           |
| Mocha           | 11.x     | Test framework                       |
| Chai            | 6.x      | Assertion library                    |

## Screenshot
<img width="995" height="741" alt="Screenshot 2026-05-22 153618" src="https://github.com/user-attachments/assets/411f7541-786c-4200-b88d-76ff98182de0" />
<img width="1610" height="940" alt="Screenshot 2026-05-22 153649" src="https://github.com/user-attachments/assets/cf3521fd-072c-42d3-b9c8-fbbb82b907d5" />
<img width="1786" height="1012" alt="Screenshot 2026-05-22 153636" src="https://github.com/user-attachments/assets/68bf6d59-9def-437a-8dfc-97338f74de38" />


## Referensi

- [Hardhat Documentation](https://hardhat.org/docs)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [Ethers.js Documentation](https://docs.ethers.org/v6/)
- [Chai Assertion Library](https://www.chaijs.com/)
- [Module 09 - Hardhat Setup](https://github.com/mocatfrio/blockchain-technology/blob/main/module-09.md)
- [Module 10 - Testing](https://github.com/mocatfrio/blockchain-technology/blob/main/module-10.md)
- [Module 11 - Deployment](https://github.com/mocatfrio/blockchain-technology/blob/main/module-11.md)
