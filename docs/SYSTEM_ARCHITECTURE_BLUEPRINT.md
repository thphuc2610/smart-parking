# Smart Parking System - Architecture Blueprint

This document is the implementation reference built from the provided project materials:

- Function decomposition diagram.
- Database diagram.
- Business flow diagram.
- System architecture diagram.

The goal is to keep the code aligned with the project documents and avoid drifting into unrelated architecture.

## 1. Target Architecture

```text
Users
├── Admin / Manager
├── Staff / Parking operator
└── End user

Frontend
├── Admin Web
├── Staff Web
└── User Mobile App

Backend Infrastructure
├── Cloud Backend API
├── Device Core
├── Notification module
├── Storage module
├── Log module
└── Database

Devices
├── Camera
├── LED display
├── Barrier
└── Slot sensor
```

## 2. Current Repository Mapping

| Architecture block | Repository path | Status |
|---|---|---|
| Cloud Backend API | `smart-parking-system-backend` | Implemented and being extended |
| Admin Web | `smart-parking-system-admin-web` | Split from legacy frontend |
| Staff Web | `smart-parking-system-staff-web` | Split from legacy frontend |
| User Mobile App | `smart-parking-system-mobile` | Not created yet |
| Device Core | Backend `Device` model/API | Initial implementation |
| Session Core | Backend `ParkingSession` model/API | Initial implementation |
| Database | MongoDB/Mongoose | Existing |
| File/Object Storage | Backend storage service | Not implemented yet |
| Notification Manager | Backend notification service | Not implemented yet |
| Logs | Backend file logger | Implemented as daily log files |

## 3. Technology Decisions

| Area | Decision |
|---|---|
| Backend runtime | Node.js |
| Backend framework | Express.js |
| Database | MongoDB with Mongoose |
| Web frontend | React Web |
| Staff/Admin split | Two separate web apps |
| Mobile app | React Native/Expo later |
| Device broker | Simulated by HTTP REST in current phase |
| Real broker | MQTT/EMQX can be added later |
| Object storage | Local abstraction first, S3/MinIO later |
| Audit history | File logs, no `AuditLog` database model |

## 4. Main Domains

| Domain | Purpose | Current entities |
|---|---|---|
| Auth and users | Login, role control, account data | `User` |
| Parking management | Parking lots and slots | `ParkingLot`, `Slot` |
| Booking | Advance reservations | `Booking` |
| Parking session | Real vehicle entry/exit | `ParkingSession` |
| Payment | Booking/fine/extension payment | `Payment` |
| Staff operation | QR verification, entry, exit | Staff API |
| Admin operation | Dashboard, reports, management | Admin API |
| Device operation | Camera/LED/barrier/sensor | `Device` |
| Feedback/support | User feedback | `Feedback` |
| Logging | Technical and operation logs | Daily log files |

## 5. Business Flows

### 5.1 Booking Entry Flow

```text
User books slot
-> Payment completed
-> Booking confirmed
-> Staff scans QR at gate
-> Backend verifies booking
-> Backend creates ParkingSession
-> Slot becomes occupied
-> Barrier command is simulated/logged
-> Vehicle enters parking lot
```

### 5.2 Walk-In Entry Flow

Current phase: not implemented.

Target flow:

```text
Camera detects vehicle
-> Backend checks available slot
-> Staff/operator confirms vehicle type and plate
-> Backend creates ParkingSession without Booking
-> Slot becomes occupied
-> Barrier command is simulated/logged
```

### 5.3 Exit Flow

```text
Staff scans/searches active session
-> Backend checks expected exit time
-> If overstay, calculate fine
-> If payment/fine is valid, close ParkingSession
-> Slot becomes available
-> Barrier command is simulated/logged
-> Vehicle exits
```

### 5.4 Device Command Flow

```text
Staff/Admin triggers command
-> Backend validates device
-> Device command is simulated by API
-> Command is written to device log file
-> Device status/metadata is updated
```

## 6. Frontend Responsibilities

### Staff Web

Purpose: fast operation at the parking booth.

Required features:

- Staff login only.
- QR lookup.
- Verify entry.
- Active parked sessions.
- Confirm vehicle exit.
- Show overstay/fine.
- Basic device command shortcuts later.
- Hikvision ANPR monitor and manual barrier open.

Current source path:

```text
smart-parking-system-staff-web/src
```

### Admin Web

Purpose: management and reporting.

Required features:

- Admin login only.
- Dashboard.
- Parking lot management.
- Slot management.
- Staff/account management.
- Device management.
- Reports and statistics.
- Log visibility later.

Current source path:

```text
smart-parking-system-admin-web/src
```

### Mobile App

Purpose: end-user booking experience.

Required features:

- User register/login.
- Find nearby parking.
- View slots.
- Book slot.
- Pay booking/fine.
- Show booking QR.
- Booking history.
- Notifications.

Current status: not created.

## 7. Backend API Groups

| API group | Purpose |
|---|---|
| `/api/auth` | Login/register/profile |
| `/api/parking` | Parking lots and slots |
| `/api/bookings` | User booking flow |
| `/api/staff` | Staff entry/exit operation |
| `/api/sessions` | Active parking sessions |
| `/api/devices` | Camera/LED/barrier/sensor management |
| `/api/hikvision` | Hikvision ANPR ingest, monitor, barrier control |
| `/api/admin` | Dashboard and reports |
| `/api/payments` | Payment/fine flow |
| `/api/feedbacks` | Support/feedback |

## 8. Storage and Logs

Current logging strategy:

```text
smart-parking-system-backend/logs/YYYY-MM-DD/
├── info-log-0.log
├── warn-log-0.log
├── error-log-0.log
├── request-log-0.log
├── device-log-0.log
└── payment-log-0.log
```

Storage target:

```text
storage/
├── vehicle-images
├── qr-codes
└── uploads
```

S3/MinIO should be added behind a service abstraction later.

## 9. Implementation Order

1. Stabilize Staff Web and Staff API.
2. Stabilize ParkingSession entry/exit flow.
3. Add Device Core screens/API usage.
4. Stabilize Admin Web dashboard and management.
5. Add storage service abstraction.
6. Add notification service abstraction.
7. Create Mobile App with React Native/Expo.
8. Add MQTT/EMQX only if real devices are required.

## 10. Rules For Future Changes

- Do not create an `AuditLog` database model.
- Use daily file logs for technical and operation traces.
- Keep Staff Web and Admin Web separate.
- Do not reuse React Web source directly for mobile.
- Do not introduce MQTT/EMQX before the HTTP simulation flow is stable.
- Keep the existing Express structure unless a refactor clearly reduces complexity.
